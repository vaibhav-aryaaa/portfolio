from pathlib import Path
import sys

REPO_ROOT = Path(__file__).resolve().parent.parent.parent
sys.path.insert(0, str(REPO_ROOT / "scripts"))

from check_consistency import check_consistency  # noqa: E402


def test_knowledge_base_consistency():
    errors = check_consistency()
    assert not errors, "Consistency errors:\n" + "\n".join(errors)
