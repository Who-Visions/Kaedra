import sys
import os
import unittest
from unittest.mock import MagicMock, patch

sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))
# universe_text lives in legacy/, not the repo root; keep its module
# name intact so patch('universe_text....') targets still resolve.
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), '..', 'legacy')))

# Mock modules before import (Google mocks removed in the Muse Native
# migration — universe_text no longer imports google/genai.)
sys.modules['kaedra.services.lifx'] = MagicMock()
sys.modules['kaedra.services.notion'] = MagicMock()
sys.modules['kaedra.core.config'] = MagicMock()
sys.modules['kaedra.core.config'].PROJECT_ID = "mock-project"
sys.modules['kaedra.core.config'].LIFX_TOKEN = "mock-token"

from universe_text import StoryEngine, Mode

class TestLIFXTrigger(unittest.TestCase):
    def test_living_room_trigger(self):
        print("Testing LIFX Trigger Logic...")
        engine = StoryEngine()
        
        # Inject mock LIFX
        mock_lifx = MagicMock()
        engine.lifx = mock_lifx
        # StoryEngine.__init__ already ran update_lights(), and LifxGate
        # deduplicates an identical signature for 0.6s, so without this
        # reset the test passes or errors depending on import speed.
        engine.lifx_gate._last_sig = None
        engine.lifx_gate._last_sig_time = 0.0
        
        # 1. Trigger update
        engine.update_lights()
        
        # 2. Check call args
        args, kwargs = mock_lifx.set_color.call_args
        target = args[0]
        
        print(f"LIFX Target: {target}")
        # universe_text deliberately targets Eden only (update_lights:
        # "Primary target: Eden (NEVER Eve - bedroom light)"). The old
        # assertion demanded 'group:Living Room', which the code only
        # lists, never sets; following it would widen the blast radius.
        self.assertEqual(target, "label:Eden", "Lights must target Eden only")
        targets = [c.args[0] for c in mock_lifx.set_color.call_args_list if c.args]
        for forbidden in ("label:Eve", "group:Living Room", "all"):
            self.assertNotIn(forbidden, targets)
        print("✔ Verified: Lights target Eden, never Eve or the whole group")

if __name__ == "__main__":
    unittest.main()
