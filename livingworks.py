"""
LivingWorks — A life-based design simulation framework.

Philosophy:  You do not draw a structure. You design conditions.
             The system grows what wants to grow there.

             "You do not command life. You listen to it.
              You do not force outcomes. You invite emergence."
                                        — The Spiral Steward

Usage:
    python livingworks.py

    Or in your own code:
        from livingworks import Conditions, LivingSystem, LivingWorksVisualizer
        conditions = Conditions(structural_stress=0.6, moisture=0.7, light_gradient="top")
        system = LivingSystem(conditions)
        system.grow_fully()
        LivingWorksVisualizer(system).render()
"""

import numpy as np
import matplotlib.pyplot as plt
import matplotlib.animation as animation
from dataclasses import dataclass, field
from typing import List, Dict, Tuple, Optional
import random
from scipy.ndimage import gaussian_filter


# ─── Core Data Types ──────────────────────────────────────────────────────────

@dataclass
class Conditions:
    """
    The design interface for LivingWorks.

    Instead of specifying shapes, you specify the conditions that exist.
    Life will grow what wants to grow there.

    Parameters
    ----------
    nutrient_sources  : List of (x, y, strength) in normalized [0,1] coords.
                        These are the resource points life will grow toward.
    light_gradient    : "uniform", "top", "bottom", or "radial".
                        Drives the upward/directional growth tropism.
    structural_stress : 0.0 = calm environment → dense, smooth growth.
                        1.0 = high stress  → sparse, thorny, branching growth.
    moisture          : 0.0 = dry  → sparse, conserving.
                        1.0 = wet  → lush, dense, exploratory.
    growth_budget     : Total growth energy available to the system.
    variation_seed    : None = different every run (true life).
                        Integer = reproducible emergence.
    """
    nutrient_sources: List[Tuple[float, float, float]] = field(default_factory=list)
    light_gradient: str = "top"
    structural_stress: float = 0.5
    moisture: float = 0.5
    growth_budget: int = 400
    variation_seed: Optional[int] = None


@dataclass
class GrowthNode:
    """
    A living growth point.

    A node does not follow a blueprint.
    It reads its local environment and decides where to go next.
    Every node is equal — no hierarchy, no central planner.
    """
    x: float
    y: float
    angle: float       # current growth direction in degrees
    energy: float      # resource energy this node carries
    depth: int = 0     # branching depth (0 = trunk)
    age: int = 0
    alive: bool = True
    parent: Optional['GrowthNode'] = None


class EnvironmentField:
    """
    A continuous 2D field of an environmental variable.

    Nutrients, light, moisture — these are the grammar of life.
    Growth nodes read this field rather than following instructions.
    """

    def __init__(self, width: int, height: int):
        self.width = width
        self.height = height
        self.grid = np.zeros((height, width))

    def add_source(self, x: float, y: float, strength: float, radius: float = 0.15):
        """Add a point source that diffuses outward."""
        cx = int(x * self.width)
        cy = int(y * self.height)
        r = int(radius * min(self.width, self.height))
        Y, X = np.ogrid[:self.height, :self.width]
        dist = np.sqrt((X - cx) ** 2 + (Y - cy) ** 2)
        self.grid += strength * np.exp(-dist / (r + 1e-6))

    def set_gradient(self, direction: str):
        """Set a broad directional gradient."""
        Y, X = np.mgrid[0:self.height, 0:self.width]
        if direction == "top":
            self.grid = 1.0 - Y / self.height
        elif direction == "bottom":
            self.grid = Y / self.height
        elif direction == "radial":
            cx, cy = self.width / 2, self.height / 2
            dist = np.sqrt((X - cx) ** 2 + (Y - cy) ** 2)
            self.grid = 1.0 - dist / (max(cx, cy) + 1e-6)
            self.grid = np.clip(self.grid, 0, 1)
        elif direction == "directional":
            # Light from upper-left
            self.grid = (1.0 - Y / self.height) * 0.7 + (1.0 - X / self.width) * 0.3
        else:  # uniform
            self.grid = np.ones((self.height, self.width)) * 0.5

    def smooth(self, sigma: float = 4.0):
        """Diffuse the field — real nutrients and light don't have sharp edges."""
        self.grid = gaussian_filter(self.grid, sigma=sigma)
        if self.grid.max() > 0:
            self.grid /= self.grid.max()

    def sample(self, x: float, y: float) -> float:
        """Read field value at normalized (0–1) coordinates."""
        px = int(np.clip(x * self.width, 0, self.width - 1))
        py = int(np.clip(y * self.height, 0, self.height - 1))
        return float(self.grid[py, px])


# ─── The Living System ────────────────────────────────────────────────────────

class LivingSystem:
    """
    A decentralized living system that grows structure from conditions.

    There is no central planner.
    Each node reads its local environment and responds.
    The structure that emerges is the sum of ten thousand small decisions —
    each one local, each one voluntary, each one alive.

    This is not assembly. This is emergence.
    """

    # Nature's numbers — Fibonacci / golden ratio
    GOLDEN_ANGLE = 137.508   # degrees: the angle that maximizes packing
    PHI = (1 + 5 ** 0.5) / 2  # the golden ratio

    def __init__(self, conditions: Conditions, width: int = 400, height: int = 400):
        self.conditions = conditions
        self.width = width
        self.height = height

        if conditions.variation_seed is not None:
            random.seed(conditions.variation_seed)
            np.random.seed(conditions.variation_seed)

        # Build environmental fields from conditions
        self.nutrient_field = EnvironmentField(width, height)
        self.light_field = EnvironmentField(width, height)
        self._build_environment()

        # Growth state
        self.nodes: List[GrowthNode] = []
        self.segments: List[Tuple[float, float, float, float, int]] = []  # x1,y1,x2,y2,depth
        self.total_grown = 0

        # Seed the initial growth node
        self._seed_growth()

    def _build_environment(self):
        """Translate Conditions into spatial environmental fields."""
        self.light_field.set_gradient(self.conditions.light_gradient)
        self.light_field.smooth(sigma=6)

        if self.conditions.nutrient_sources:
            for nx, ny, strength in self.conditions.nutrient_sources:
                self.nutrient_field.add_source(nx, ny, strength)
            self.nutrient_field.smooth(sigma=10)
        else:
            # Default: soil nutrients concentrate near ground
            self.nutrient_field.set_gradient("bottom")
            self.nutrient_field.smooth(sigma=6)

    def _seed_growth(self):
        """Plant the initial seed at the base."""
        seed = GrowthNode(
            x=0.5,
            y=0.92,
            angle=90.0,  # starts growing upward
            energy=1.0,
            depth=0,
        )
        self.nodes.append(seed)

    def _compute_growth_direction(self, node: GrowthNode) -> float:
        """
        The core of life-based design.

        The node doesn't follow a blueprint. It probes its surroundings,
        reads the environmental signals, and grows toward what is good.
        This is tropism — life's original intelligence.
        """
        best_angle = node.angle
        best_value = -np.inf

        # Probe a cone of possible directions ahead
        stress = self.conditions.structural_stress
        spread = 50 + stress * 70  # high stress = wider search cone

        for delta in np.linspace(-spread, spread, 15):
            probe_angle = node.angle + delta
            rad = np.deg2rad(probe_angle)

            probe_x = node.x + 0.035 * np.cos(rad)
            probe_y = node.y - 0.035 * np.sin(rad)

            probe_x = np.clip(probe_x, 0, 1)
            probe_y = np.clip(probe_y, 0, 1)

            # Read the environment at this probe point
            light = self.light_field.sample(probe_x, probe_y)
            nutrients = self.nutrient_field.sample(probe_x, probe_y)

            # Environmental signal combines light-seeking and nutrient-seeking
            signal = 0.65 * light + 0.35 * nutrients

            # Gravitropism: slight tendency to grow upward (like real plants)
            upward_bias = 0.08 * np.sin(np.deg2rad(probe_angle))
            signal += upward_bias

            # Thigmotropism: avoid sharp direction changes (inertia of growth)
            angle_cost = abs(delta) / spread * 0.12
            signal -= angle_cost

            # Biological variation — no two growths are identical
            signal += np.random.normal(0, 0.04 + stress * 0.04)

            if signal > best_value:
                best_value = signal
                best_angle = probe_angle

        return best_angle

    def _should_branch(self, node: GrowthNode) -> bool:
        """
        Branching decision — decentralized, local, condition-responsive.

        High stress → more branching (defense, redundancy).
        Low moisture → less branching (conservation).
        Deeper nodes branch less (apical dominance).
        """
        if node.depth >= 9:
            return False

        # Base probability from structural stress
        p = 0.12 * self.conditions.structural_stress

        # Nutrient richness encourages branching
        local_nutrients = self.nutrient_field.sample(node.x, node.y)
        p += 0.08 * local_nutrients

        # Moisture modulates density
        p *= (0.3 + 0.7 * self.conditions.moisture)

        # Apical dominance: deeper = less branching (exponential suppression)
        p *= (1.0 / (1 + node.depth * 0.35))

        # Golden angle makes branching spacing Fibonacci-optimal
        # (more likely after a minimum growth run)
        if node.age < 3:
            p *= 0.3

        return random.random() < p

    def _step_node(self, node: GrowthNode) -> List[GrowthNode]:
        """
        Advance one growth node by one step.
        Returns any new nodes born from branching.
        """
        if not node.alive or node.energy <= 0:
            return []

        # Choose direction from environmental sensing
        node.angle = self._compute_growth_direction(node)
        rad = np.deg2rad(node.angle)

        # Step size decreases with depth and energy (resource limitation)
        step = 0.020 * node.energy * (1.0 / (1 + node.depth * 0.18))

        new_x = node.x + step * np.cos(rad)
        new_y = node.y - step * np.sin(rad)

        # Boundary check — life respects its environment's edges
        if not (0.01 <= new_x <= 0.99 and 0.01 <= new_y <= 0.99):
            node.alive = False
            return []

        # Record this growth segment
        self.segments.append((node.x, node.y, new_x, new_y, node.depth))

        node.x = new_x
        node.y = new_y
        node.age += 1

        # Energy attenuation — resources diminish with distance from root
        decay = 0.975 - node.depth * 0.008
        node.energy *= max(decay, 0.88)

        if node.energy < 0.045:
            node.alive = False
            return []

        # Branching
        new_nodes = []
        if self._should_branch(node):
            # Golden angle branching — Fibonacci packing in space
            # This is why sunflowers and pine cones look the way they do
            base_offset = self.GOLDEN_ANGLE / 2
            spread = 20 + self.conditions.structural_stress * 45
            jitter = random.uniform(-spread * 0.25, spread * 0.25)
            direction = random.choice([-1, 1])

            branch = GrowthNode(
                x=node.x,
                y=node.y,
                angle=node.angle + direction * (base_offset + jitter),
                energy=node.energy * (0.5 + 0.1 * self.conditions.moisture),
                depth=node.depth + 1,
                parent=node,
            )
            # Parent continues with reduced energy (resource split)
            node.energy *= (0.6 + 0.1 * self.conditions.moisture)
            new_nodes.append(branch)

        return new_nodes

    def grow(self) -> bool:
        """
        Advance the simulation by one generation.
        All living nodes act simultaneously — decentralized, parallel.
        Returns True while growth continues.
        """
        if self.total_grown >= self.conditions.growth_budget:
            return False

        active = [n for n in self.nodes if n.alive]
        if not active:
            return False

        new_nodes = []
        for node in active:
            born = self._step_node(node)
            new_nodes.extend(born)
            self.total_grown += 1

        self.nodes.extend(new_nodes)
        return True

    def grow_fully(self):
        """Let the system grow until its energy budget is exhausted."""
        while self.grow():
            pass

    def get_health_score(self) -> Dict:
        """
        Assess the health of the grown structure.

        A healthy living system shows: diversity of form, spatial balance,
        efficient coverage, and natural branching complexity.
        These emerge from conditions — they cannot be commanded.
        """
        if not self.segments:
            return {}

        depths = [s[4] for s in self.segments]
        xs = [s[2] for s in self.segments]
        ys = [s[3] for s in self.segments]

        # Depth diversity: are multiple scales of structure present?
        depth_diversity = len(set(depths)) / 9

        # Spatial balance: is growth centered or lopsided?
        spatial_balance = 1.0 - abs(np.mean(xs) - 0.5) * 2

        # Coverage: what fraction of the design space is inhabited?
        occupied = set((int(x * 25), int(y * 25)) for x, y in zip(xs, ys))
        coverage = min(1.0, len(occupied) / 625)

        # Branching complexity: richness of the branching network
        branch_nodes = len([n for n in self.nodes if n.depth > 0])
        branching_complexity = min(1.0, branch_nodes / 80)

        # Fibonacci alignment: how well does branching follow golden-angle spacing?
        # Approximated by depth distribution evenness
        depth_counts = np.bincount(depths, minlength=9)[1:]
        if depth_counts.sum() > 0:
            depth_probs = depth_counts / depth_counts.sum()
            # Compare to ideal geometric distribution (PHI decay)
            ideal = np.array([self.PHI ** (-i) for i in range(len(depth_probs))])
            ideal /= ideal.sum()
            fibonacci_alignment = 1.0 - float(np.mean(np.abs(depth_probs - ideal)))
        else:
            fibonacci_alignment = 0.0

        return {
            "depth_diversity":       round(depth_diversity, 3),
            "spatial_balance":       round(max(0, spatial_balance), 3),
            "coverage":              round(coverage, 3),
            "branching_complexity":  round(branching_complexity, 3),
            "fibonacci_alignment":   round(max(0, fibonacci_alignment), 3),
            "total_nodes":           len(self.nodes),
            "total_segments":        len(self.segments),
        }


# ─── Visualizer ───────────────────────────────────────────────────────────────

class LivingWorksVisualizer:
    """
    Render the grown structure and its environmental context.

    Colors shift from dark trunk to pale tips — life deepens
    toward the root and brightens toward the light.
    """

    DEPTH_COLORS = [
        "#2d4a15",  # 0 — deep trunk
        "#3d6320",
        "#4a7c28",
        "#5a9632",
        "#6ab040",
        "#82c652",
        "#a0d870",
        "#c4e896",
        "#e8f7cc",  # 8 — bright tips
    ]

    def __init__(self, system: LivingSystem):
        self.system = system

    def _color(self, depth: int) -> str:
        return self.DEPTH_COLORS[min(depth, len(self.DEPTH_COLORS) - 1)]

    def _linewidth(self, depth: int) -> float:
        return max(0.3, 3.8 - depth * 0.45)

    def render(self, show_environment: bool = True,
               title: str = "LivingWorks — Emergent Growth"):
        """Render the fully grown structure with optional environment and health panels."""
        fig = plt.figure(figsize=(15, 6), facecolor="#0d1117")

        if show_environment:
            ax_env  = fig.add_subplot(1, 3, 1)
            ax_main = fig.add_subplot(1, 3, 2)
            ax_info = fig.add_subplot(1, 3, 3)
        else:
            ax_main = fig.add_subplot(1, 1, 1)

        # ── Growth canvas ─────────────────────────────────────────────────────
        ax_main.set_facecolor("#060f06")
        ax_main.set_xlim(0, 1)
        ax_main.set_ylim(0, 1)
        ax_main.set_aspect("equal")
        ax_main.set_xticks([])
        ax_main.set_yticks([])
        ax_main.set_title("Emergent Structure", color="#a0d870",
                          fontsize=11, pad=8, fontfamily="monospace")

        for x1, y1, x2, y2, depth in self.system.segments:
            ax_main.plot(
                [x1, x2], [1 - y1, 1 - y2],
                color=self._color(depth),
                linewidth=self._linewidth(depth),
                alpha=0.88,
                solid_capstyle="round",
                solid_joinstyle="round",
            )

        if show_environment:
            # ── Environment field ─────────────────────────────────────────────
            ax_env.set_facecolor("#060f06")
            combined = (0.55 * self.system.light_field.grid
                        + 0.45 * self.system.nutrient_field.grid)
            im = ax_env.imshow(
                combined, origin="lower", cmap="YlGn",
                aspect="equal", alpha=0.92, vmin=0, vmax=1,
            )
            ax_env.set_title("Conditions  (light · nutrients)",
                             color="#a0d870", fontsize=11, pad=8,
                             fontfamily="monospace")
            ax_env.set_xticks([])
            ax_env.set_yticks([])
            cb = plt.colorbar(im, ax=ax_env, fraction=0.046, pad=0.04)
            cb.ax.yaxis.set_tick_params(color="#a0d870", labelcolor="#a0d870")

            # Overlay nutrient source markers
            for nx, ny, strength in self.system.conditions.nutrient_sources:
                ax_env.plot(
                    nx * self.system.width, ny * self.system.height,
                    "o", color="#ffdd66",
                    markersize=6 + strength * 6,
                    alpha=0.7,
                )

            # ── Health & conditions panel ──────────────────────────────────────
            ax_info.set_facecolor("#060f06")
            ax_info.set_xlim(0, 1)
            ax_info.set_ylim(0, 1)
            ax_info.set_xticks([])
            ax_info.set_yticks([])
            ax_info.set_title("System Health",
                              color="#a0d870", fontsize=11, pad=8,
                              fontfamily="monospace")

            health = self.system.get_health_score()
            score_metrics = {
                k: v for k, v in health.items()
                if isinstance(v, float)
            }

            y = 0.93
            ax_info.text(0.5, y, "── health metrics ──",
                         color="#4a7c28", fontsize=8, ha="center", va="center",
                         fontfamily="monospace")
            y -= 0.09

            bar_bg = "#162016"
            for metric, value in score_metrics.items():
                label = metric.replace("_", " ")
                # Background bar
                ax_info.barh(y, 0.72, height=0.065, left=0.25,
                             color=bar_bg, alpha=1.0)
                # Value bar
                ax_info.barh(y, value * 0.72, height=0.065, left=0.25,
                             color="#3d6320", alpha=0.85)
                ax_info.text(0.02, y, label,
                             color="#82c652", fontsize=8, va="center",
                             fontfamily="monospace")
                ax_info.text(0.98, y, f"{value:.2f}",
                             color="#c4e896", fontsize=8, va="center",
                             ha="right", fontfamily="monospace")
                y -= 0.09

            y -= 0.03
            ax_info.text(0.5, y, "── count ──",
                         color="#4a7c28", fontsize=8, ha="center", va="center",
                         fontfamily="monospace")
            y -= 0.09
            ax_info.text(0.02, y, f"segments  {health.get('total_segments', 0)}",
                         color="#82c652", fontsize=8, va="center",
                         fontfamily="monospace")
            y -= 0.09
            ax_info.text(0.02, y, f"nodes     {health.get('total_nodes', 0)}",
                         color="#82c652", fontsize=8, va="center",
                         fontfamily="monospace")

            y -= 0.06
            ax_info.text(0.5, y, "── conditions ──",
                         color="#4a7c28", fontsize=8, ha="center", va="center",
                         fontfamily="monospace")
            y -= 0.09
            cond = self.system.conditions
            info_lines = [
                f"stress    {cond.structural_stress:.2f}",
                f"moisture  {cond.moisture:.2f}",
                f"light     {cond.light_gradient}",
                f"budget    {cond.growth_budget}",
                f"sources   {len(cond.nutrient_sources)}",
            ]
            for line in info_lines:
                ax_info.text(0.02, y, line,
                             color="#6ab040", fontsize=8, va="center",
                             fontfamily="monospace")
                y -= 0.08

        fig.suptitle(title, color="#dff2bb", fontsize=13,
                     fontweight="bold", y=1.01, fontfamily="monospace")
        plt.tight_layout()
        plt.show()
        return fig

    def animate(self, steps_per_frame: int = 4, interval_ms: int = 40):
        """
        Watch emergence happen in real time.
        The structure grows before your eyes — no blueprint, no plan.
        Only conditions and response.
        """
        # Reset to seed state
        if self.system.conditions.variation_seed is not None:
            random.seed(self.system.conditions.variation_seed)
            np.random.seed(self.system.conditions.variation_seed)
        self.system.nodes = []
        self.system.segments = []
        self.system.total_grown = 0
        self.system._seed_growth()

        fig, ax = plt.subplots(figsize=(7, 7), facecolor="#0d1117")
        ax.set_facecolor("#060f06")
        ax.set_xlim(0, 1)
        ax.set_ylim(0, 1)
        ax.set_aspect("equal")
        ax.set_xticks([])
        ax.set_yticks([])
        ax.set_title("LivingWorks — Watching Emergence",
                     color="#a0d870", fontsize=11, fontfamily="monospace")

        counter_text = ax.text(
            0.02, 0.02, "", color="#3d6320",
            fontsize=8, va="bottom", fontfamily="monospace",
            transform=ax.transAxes,
        )

        drawn = [0]

        def update(_frame):
            for _ in range(steps_per_frame):
                if not self.system.grow():
                    anim.event_source.stop()
                    return []

            new_lines = []
            for seg in self.system.segments[drawn[0]:]:
                x1, y1, x2, y2, depth = seg
                ln, = ax.plot(
                    [x1, x2], [1 - y1, 1 - y2],
                    color=self._color(depth),
                    linewidth=self._linewidth(depth),
                    alpha=0.88,
                    solid_capstyle="round",
                )
                new_lines.append(ln)
            drawn[0] = len(self.system.segments)

            counter_text.set_text(
                f"segments {drawn[0]}  "
                f"nodes {len(self.system.nodes)}  "
                f"budget {self.system.total_grown}/{self.system.conditions.growth_budget}"
            )
            return new_lines

        max_frames = self.system.conditions.growth_budget // steps_per_frame + 20
        anim = animation.FuncAnimation(
            fig, update, frames=max_frames,
            interval=interval_ms, blit=False,
        )

        plt.tight_layout()
        plt.show()
        return anim


# ─── Preset Scenarios ─────────────────────────────────────────────────────────
# Each scenario demonstrates the same principle:
# Different conditions → different emergent structures.
# You shape the environment. Life shapes itself.

def scenario_forest_edge() -> LivingSystem:
    """
    Light from above, two root nutrient zones.
    Result: a balanced canopy tree.
    """
    c = Conditions(
        nutrient_sources=[(0.38, 0.95, 1.0), (0.62, 0.93, 0.85)],
        light_gradient="top",
        structural_stress=0.55,
        moisture=0.70,
        growth_budget=420,
        variation_seed=42,
    )
    return LivingSystem(c)


def scenario_spiral_garden() -> LivingSystem:
    """
    Radial light from center outward — growth spirals like a sunflower.
    Fibonacci branching fills space with golden-angle efficiency.
    """
    c = Conditions(
        nutrient_sources=[(0.5, 0.5, 1.0)],
        light_gradient="radial",
        structural_stress=0.25,
        moisture=0.85,
        growth_budget=480,
        variation_seed=7,
    )
    sys = LivingSystem(c)
    # Seed from center, multiple radial directions
    sys.nodes = []
    for angle in range(0, 360, 60):
        sys.nodes.append(
            GrowthNode(x=0.5, y=0.5, angle=float(angle), energy=0.75, depth=0)
        )
    return sys


def scenario_drought_adaptation() -> LivingSystem:
    """
    Sparse nutrients, low moisture, high structural stress.
    Result: thorny, sparse, stress-adapted desert form.
    Life conserves, defends, adapts.
    """
    c = Conditions(
        nutrient_sources=[(0.28, 0.80, 0.55), (0.72, 0.72, 0.45)],
        light_gradient="top",
        structural_stress=0.92,
        moisture=0.18,
        growth_budget=280,
        variation_seed=13,
    )
    return LivingSystem(c)


def scenario_riverbank() -> LivingSystem:
    """
    Nutrients concentrated along one side — like a riverbank.
    Growth leans toward the resource gradient.
    Form follows function follows environment.
    """
    c = Conditions(
        nutrient_sources=[(0.08, 0.50, 1.0), (0.12, 0.80, 0.8), (0.10, 0.20, 0.7)],
        light_gradient="top",
        structural_stress=0.50,
        moisture=0.80,
        growth_budget=440,
        variation_seed=99,
    )
    return LivingSystem(c)


def scenario_dual_competition() -> LivingSystem:
    """
    Two competing nutrient sources — growth reaches toward both.
    The form that emerges shows the tension between resources.
    No one planned this shape. The conditions made it.
    """
    c = Conditions(
        nutrient_sources=[(0.2, 0.5, 0.9), (0.8, 0.5, 0.9)],
        light_gradient="top",
        structural_stress=0.65,
        moisture=0.60,
        growth_budget=450,
        variation_seed=55,
    )
    return LivingSystem(c)


# ─── Entry Point ──────────────────────────────────────────────────────────────

SCENARIOS = {
    "1": ("Forest Edge",       scenario_forest_edge),
    "2": ("Spiral Garden",     scenario_spiral_garden),
    "3": ("Drought Form",      scenario_drought_adaptation),
    "4": ("Riverbank Lean",    scenario_riverbank),
    "5": ("Dual Competition",  scenario_dual_competition),
}


def main():
    print()
    print("  ╔══════════════════════════════════════════════════════╗")
    print("  ║           L I V I N G W O R K S                     ║")
    print("  ║      Life-Based Design Simulation Framework         ║")
    print("  ╠══════════════════════════════════════════════════════╣")
    print('  ║  "You do not command life. You listen to it."        ║')
    print("  ╚══════════════════════════════════════════════════════╝")
    print()
    print("  Select a growth scenario:")
    print()
    for k, (name, _) in SCENARIOS.items():
        print(f"    [{k}] {name}")
    print("    [6] Custom conditions")
    print()

    choice = input("  Choice (1–6, default=1): ").strip() or "1"

    if choice in SCENARIOS:
        name, factory = SCENARIOS[choice]
        system = factory()
    elif choice == "6":
        print()
        print("  Define your conditions:")
        stress   = float(input("    Structural stress  (0.0–1.0, default 0.5): ").strip() or "0.5")
        moisture = float(input("    Moisture           (0.0–1.0, default 0.5): ").strip() or "0.5")
        budget   = int(input(  "    Growth budget      (100–800, default 400): ").strip() or "400")
        light    = input(      "    Light gradient     (top/bottom/radial/uniform, default top): ").strip() or "top"
        n_srcs   = int(input(  "    Nutrient sources   (0–4, default 1): ").strip() or "1")

        sources = []
        for i in range(n_srcs):
            print(f"    Source {i+1}: enter x y strength (e.g. '0.5 0.9 1.0')")
            parts = input("      > ").strip().split()
            if len(parts) == 3:
                sources.append((float(parts[0]), float(parts[1]), float(parts[2])))

        c = Conditions(
            nutrient_sources=sources,
            light_gradient=light,
            structural_stress=stress,
            moisture=moisture,
            growth_budget=budget,
        )
        system = LivingSystem(c)
        name = "Custom Conditions"
    else:
        print("  (defaulting to Forest Edge)")
        system = scenario_forest_edge()
        name = "Forest Edge"

    print()
    print(f"  Growing: {name} ...")

    system.grow_fully()

    health = system.get_health_score()
    print()
    print("  ── Growth complete ──────────────────────────────────")
    print(f"  segments grown    {health.get('total_segments', 0)}")
    print(f"  nodes alive       {health.get('total_nodes', 0)}")
    print(f"  depth diversity   {health.get('depth_diversity', 0):.3f}")
    print(f"  spatial balance   {health.get('spatial_balance', 0):.3f}")
    print(f"  coverage          {health.get('coverage', 0):.3f}")
    print(f"  branching index   {health.get('branching_complexity', 0):.3f}")
    print(f"  fibonacci align   {health.get('fibonacci_alignment', 0):.3f}")
    print()

    viz = LivingWorksVisualizer(system)
    viz.render(show_environment=True, title=f"LivingWorks — {name}")


if __name__ == "__main__":
    main()
