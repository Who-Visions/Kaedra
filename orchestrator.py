"""
Kaedra Orchestrator - Multi-Agent Coordination Engine (Muse Native)

This module serves as the central orchestration engine for Kaedra,
coordinating multiple AI agents through the Muse Native client
(kaedra/core/muse_native.py, local Ollama free lane). No Vertex AI,
no Reasoning Engine, no GCP project.
"""

import os
import json
import logging
from datetime import datetime
from typing import Dict, List, Any, Final

from kaedra.core.config import PROJECT_ID, LOCATION
from kaedra.core.muse_native import (
    MODEL_NAME,
    get_muse_client,
    health_check,
    map_model,
)

from scripts.agent_router import analyze_task, AGENT_REGISTRY
from scripts.mission_planner import plan_mission, visualize_plan, MissionPlan
from scripts.status_monitor import (
    check_system_health,
    visualize_system_health,
    AgentStatus
)
from scripts.cli_tools import CLITools
from scripts.browser_tools import BrowserToolsSync
from scripts.code_execution import CodeExecutor
from scripts.agent_communication import AgentCommunicator

# === Muse Native Configuration ===
# No GCP project, no Vertex AI, no Reasoning Engine resource. The agent id
# is the local Muse Native id from kaedra/core/config.py.
NATIVE_PROJECT_ID: Final[str] = PROJECT_ID
NATIVE_LOCATION: Final[str] = LOCATION

# Configure logging
logging.basicConfig(level=logging.INFO, format='%(levelname)s: %(message)s')
logger = logging.getLogger("kaedra.orchestrator")


# pylint: disable=too-many-instance-attributes
class KaedraOrchestrator:
    """
    Main orchestrator class for Kaedra.

    Coordinates multi-agent operations using the Muse Native engine
    for strategic intelligence and decision-making.
    """

    def __init__(self, model: str = "pro"):
        """
        Initialize Kaedra Orchestrator.

        Args:
            model: Default model routing label (flash, pro, ultra). Every
                label resolves to the one native engine via map_model().
        """
        self.model = model
        self.models = {
            "flash": MODEL_NAME,
            "pro": MODEL_NAME,
            "ultra": MODEL_NAME,
        }

        # Initialize the Muse Native client (no creds, no cloud init).
        self.client = get_muse_client()
        try:
            health = health_check()
            self.connected = bool(health.get("ok"))
            if self.connected:
                logger.info("Kaedra Orchestrator online. Muse Native connected.")
            else:
                logger.warning("Muse Native engine unhealthy: %s", health)
                logger.info("Orchestrator running in local mode.")
        except (RuntimeError, ValueError, AttributeError) as err:
            self.connected = False
            logger.warning("Muse Native connection failed: %s", err)
            logger.info("Orchestrator running in local mode.")

        # Initialize core tools
        self.cli = CLITools()
        self.browser = BrowserToolsSync(headless=True)
        self.code = CodeExecutor()
        self.comm = AgentCommunicator()

        # Load tech stack knowledge
        self.tech_stack = self._load_tech_stack()

        # Initialize orchestrator status
        self.status = AgentStatus("kaedra")
        self.status.update_status("online", task="Orchestration ready")
        self.status.save()

    def _load_tech_stack(self) -> Dict[str, Any]:
        """
        Load official tech stack knowledge base.

        Returns:
            Dict with tech stack info
        """
        tech_stack_path = os.path.join(
            os.path.dirname(__file__),
            "TECH_STACK.md"
        )

        tech_stack = {
            "loaded": False,
            "path": tech_stack_path,
            "versions": {
                "nodejs": "25.2.1",
                "react": "19.2.0",
                "nextjs": "16.0.3",
                "tailwind": "3.4",
                "shadcn": "latest",
                "nyxui": "latest",
                "reactbits": "latest",
                "nativewind": "v4",
                "threejs": "latest",
                "typescript": "latest",
                "expo": "latest",
                "kotlin": "2.2.21"
            }
        }

        if os.path.exists(tech_stack_path):
            try:
                with open(tech_stack_path, 'r', encoding='utf-8') as f:
                    tech_stack["content"] = f.read()
                    tech_stack["loaded"] = True
            except (IOError, OSError) as err:
                logger.warning("Could not load tech stack: %s", err)

        return tech_stack

    def analyze_and_route(self, task: str) -> Dict[str, Any]:
        """
        Analyze task and determine routing strategy.

        Args:
            task: Task description

        Returns:
            Dict with routing decision and metadata
        """
        analysis = analyze_task(task)

        # Use Muse Native for complex strategic analysis if connected
        if self.connected and analysis["complexity"] in ["complex", "moderate"]:
            strategic_analysis = self._get_strategic_intelligence(task, analysis)
            analysis["strategic_insight"] = strategic_analysis

        # Determine if orchestration is needed
        needs_orchestration = (
            analysis["is_multi_agent"] or
            analysis["complexity"] == "complex" or
            len(analysis["suggested_agents"]) > 1
        )

        return {
            "task": task,
            "needs_orchestration": needs_orchestration,
            "analysis": analysis,
            "timestamp": datetime.now().isoformat()
        }

    def _get_strategic_intelligence(self, task: str, analysis: Dict) -> str:
        """
        Query the Muse Native engine for strategic intelligence.
        """
        if not self.connected:
            return "Local analysis only (Muse Native not connected)"

        try:
            agents_list = ', '.join(analysis['suggested_agents'])
            prompt = (
                "As Kaedra, Shadow Tactician and Orchestrator, analyze this task:\n\n"
                f"TASK: {task}\n\n"
                "INITIAL ANALYSIS:\n"
                f"- Complexity: {analysis['complexity']}\n"
                f"- Multi-agent: {analysis['is_multi_agent']}\n"
                f"- Suggested agents: {agents_list}\n\n"
                "Provide:\n"
                "1. Strategic assessment of task complexity and risks\n"
                "2. Recommended orchestration approach\n"
                "3. Agent coordination strategy\n"
                "4. Potential failure points and mitigation\n\n"
                "Keep response tactical and concise."
            )

            response = self.client.models.generate_content(
                model=map_model(self.models[self.model]),
                contents=prompt,
            )
            return response.text or str(response)

        except (RuntimeError, ValueError, AttributeError) as err:
            return f"Strategic analysis unavailable: {err}"

    def execute_simple_task(self, task: str, agent: str) -> Dict[str, Any]:
        """
        Execute a simple single-agent task.
        """
        agent_info = AGENT_REGISTRY.get(agent, {})

        logger.info("[KAEDRA] Routing to %s", agent.upper())
        logger.debug("  Role: %s", agent_info.get('role', 'Unknown'))
        logger.debug("  API: %s", agent_info.get('api', 'Unknown'))

        # Update agent status
        agent_status = AgentStatus.load(agent)
        agent_status.update_status("busy", task=task)
        agent_status.save()

        # Agent execution logic is handled by the native engine or direct
        # calls in a production environment.
        result = {
            "status": "delegated",
            "agent": agent,
            "task": task,
            "message": f"Task delegated to {agent.upper()}. Agent should execute independently.",
            "timestamp": datetime.now().isoformat()
        }

        # Update agent back to idle
        agent_status.update_status("idle")
        agent_status.record_task_completion(success=True, response_time=0.0)
        agent_status.save()

        return result

    def execute_mission(self, mission: MissionPlan) -> Dict[str, Any]:
        """
        Execute a complex multi-agent mission.
        """
        logger.info("[KAEDRA] Executing mission: %s", mission.mission_id)
        logger.debug("%s", visualize_plan(mission))

        results = []

        for task in mission.tasks:
            # Check dependencies
            if task["dependencies"]:
                logger.debug("  Waiting for dependencies: %s", ', '.join(task['dependencies']))

            # Execute task
            logger.info("  Executing: %s (Agent: %s)", task['task_id'], task['agent'].upper())

            agent_result = self.execute_simple_task(
                task=task["description"],
                agent=task["agent"]
            )

            task["status"] = "completed"
            results.append(agent_result)

        mission.status = "completed"
        mission.save()

        return {
            "status": "completed",
            "mission_id": mission.mission_id,
            "tasks_completed": len(results),
            "results": results,
            "timestamp": datetime.now().isoformat()
        }

    def process_task(self, task: str) -> Dict[str, Any]:
        """
        Main entry point for task processing.
        """
        # Update orchestrator status
        self.status.update_status("processing", task=task)
        self.status.save()

        # Analyze and route
        routing = self.analyze_and_route(task)

        if routing["needs_orchestration"]:
            # Complex mission - plan and execute
            logger.info("[KAEDRA] Complex task detected. Planning mission...")

            mission = plan_mission(task)
            result = self.execute_mission(mission)

        else:
            # Simple task - direct routing
            primary_agent = routing["analysis"]["suggested_agents"][0]
            result = self.execute_simple_task(task, primary_agent)

        # Update orchestrator status back to idle
        self.status.update_status("idle")
        self.status.record_task_completion(success=True, response_time=1.0)
        self.status.save()

        return result

    def get_system_status(self) -> Dict[str, Any]:
        """
        Get comprehensive system status report.

        Returns:
            System status dict
        """
        health = check_system_health()

        return {
            "orchestrator": {
                "status": "online" if self.connected else "local_mode",
                "muse_native_connected": self.connected,
                "model": self.models[self.model],
                "current_task": self.status.current_task
            },
            "system_health": health,
            "timestamp": datetime.now().isoformat()
        }

    def switch_model(self, model: str) -> bool:
        """
        Switch model routing label for the native engine.
        """
        if model not in self.models:
            return False

        self.model = model
        logger.info("[KAEDRA] Switched to %s", self.models[model])
        return True

    def execute_cli_command(self, command: str, timeout: int = 30) -> Dict[str, Any]:
        """
        Execute a CLI command using Kaedra's CLI tools.
        """
        logger.info("[KAEDRA] Executing CLI: %s", command)

        result = self.cli.run_command(command, timeout=timeout)

        if result["status"] == "success":
            logger.info("[KAEDRA] ✓ Command completed")
        else:
            logger.error("[KAEDRA] ✗ Command failed: %s", result.get('stderr', 'Unknown error'))

        return result

    def get_cli_capabilities(self) -> List[str]:
        """
        Get list of available CLI and browser capabilities.

        Returns:
            List of tool categories
        """
        return [
            "File Operations (read, write, list, copy, move, remove)",
            "Git Operations (status, diff, log, add, commit, push, pull)",
            "Process Management (list, kill)",
            "System Diagnostics (disk usage, memory, system info)",
            "Search Operations (find files, grep)",
            "Package Management (pip, npm)",
            "Shell Command Execution (any bash/shell command)",
            "Browser Automation (navigate, click, type, screenshot) - Playwright/Chromium",
            "Code Execution (TypeScript, JavaScript, Python, Kotlin)",
            "Project Creation (Next.js 16.0.3, Expo, React Native)"
        ]

    def get_tech_stack_reference(self) -> Dict[str, Any]:
        """
        Get tech stack reference for agents.

        Returns:
            Tech stack information
        """
        return {
            "status": "loaded" if self.tech_stack["loaded"] else "not_loaded",
            "path": self.tech_stack["path"],
            "versions": self.tech_stack["versions"],
            "instructions": "All agents MUST reference TECH_STACK.md before coding tasks",
            "critical_rules": [
                "Use Node.js 25.2.1 (verify with node --version)",
                "Use React 19.2.0",
                "Use Next.js 16.0.3",
                "Use Tailwind CSS 3.4 (web)",
                "Use NativeWind v4 (mobile)",
                "Use TypeScript (no JavaScript)",
                "Use Shadcn UI (standard) or NyxUI (future-forward)",
                "Use ReactBits for animations",
                "Use Three.js for 3D games/graphics",
                "Use Server Components by default (Next.js)",
                "Use Expo for mobile projects",
                "Use Kotlin 2.2.21 for native/KMP"
            ]
        }


def main():
    """CLI for testing orchestrator."""
    orchestrator = KaedraOrchestrator()

    logger.info("KAEDRA ORCHESTRATOR - TEST MODE")

    # Test tasks
    test_tasks = [
        "Research Next.js 16 features",
        "Debug the authentication flow in the app",
        "Research competitor sites and build a comparison dashboard"
    ]

    for task in test_tasks:
        logger.info("TASK: %s", task)

        result = orchestrator.process_task(task)

        logger.info("[RESULT]")
        logger.info("%s", json.dumps(result, indent=2))

    # System status
    logger.info("SYSTEM STATUS")

    status = orchestrator.get_system_status()
    logger.info("%s", visualize_system_health(status["system_health"]))


if __name__ == "__main__":
    main()
