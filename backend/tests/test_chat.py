import inspect
import importlib
import os
import sys
from unittest.mock import MagicMock, patch
import pytest
from fastapi.testclient import TestClient

import main
from main import app, restore_contractions, ModelOutputSchema

client = TestClient(app)

# -------------------------------------------------------------
# Follow-up 4: B4 Endpoint Async/Sync Inspection Test
# -------------------------------------------------------------
def test_chat_endpoint_is_sync_def():
    """Verify endpoint is a plain def (not coroutine) so it runs in threadpool without blocking event loop."""
    assert inspect.iscoroutinefunction(main.chat_endpoint) is False

# -------------------------------------------------------------
# Follow-up 1 & B6: Rate Limiting Tests (Moved first to verify conftest fixture)
# -------------------------------------------------------------
def test_rate_limiting_returns_429():
    with patch("main.client") as mock_groq:
        mock_choice = MagicMock()
        mock_choice.finish_reason = "stop"
        mock_choice.message.content = '{"intent": "general", "ai_text": "Fast response"}'
        mock_groq.chat.completions.create.return_value = MagicMock(choices=[mock_choice])

        # Send queries until limit (20/min) is exceeded
        exceeded = False
        for _ in range(25):
            res = client.post("/api/chat", json={"query": "Ping"})
            if res.status_code == 429:
                exceeded = True
                assert "Too many requests" in res.json()["detail"]
                break
        assert exceeded, "Rate limit of 20/minute should have triggered 429"

def test_rate_limiting_spoofed_header_ignored_without_vercel_env():
    """Follow-up 3: Without VERCEL set, changing X-Forwarded-For does NOT reset the limit."""
    with patch.dict(os.environ, {}, clear=False):
        os.environ.pop("VERCEL", None)

        with patch("main.client") as mock_groq:
            mock_choice = MagicMock()
            mock_choice.finish_reason = "stop"
            mock_choice.message.content = '{"intent": "general", "ai_text": "Fast response"}'
            mock_groq.chat.completions.create.return_value = MagicMock(choices=[mock_choice])

            # Exhaust limit with IP 1
            for i in range(20):
                res = client.post(
                    "/api/chat",
                    json={"query": "Ping"},
                    headers={"X-Forwarded-For": f"198.51.100.{i}"}
                )
                assert res.status_code == 200

            # 21st request with a brand new spoofed X-Forwarded-For header
            res = client.post(
                "/api/chat",
                json={"query": "Ping"},
                headers={"X-Forwarded-For": "203.0.113.99"}
            )
            # Must be 429 because X-Forwarded-For was ignored without VERCEL env
            assert res.status_code == 429

# -------------------------------------------------------------
# B1 & B2: Truncation, Parse Failure & Fallback Tests
# -------------------------------------------------------------
def test_groq_finish_reason_length_falls_back_to_gemini():
    """B1 & B2: If Groq truncates (finish_reason == 'length'), it falls back to Gemini."""
    with patch("main.client") as mock_groq, patch("main.gemini_client") as mock_gemini:
        mock_choice = MagicMock()
        mock_choice.finish_reason = "length"
        mock_choice.message.content = '{"intent": "projects", "ai_text": "Trun'
        mock_groq.chat.completions.create.return_value = MagicMock(choices=[mock_choice])

        mock_gemini_resp = MagicMock()
        mock_gemini_resp.text = '{"intent": "projects", "ai_text": "Full response from Gemini"}'
        mock_gemini.models.generate_content.return_value = mock_gemini_resp

        response = client.post("/api/chat", json={"query": "Explain the AgentFlow pipeline"})
        assert response.status_code == 200
        data = response.json()
        assert data["provider"] == "gemini"
        assert data["intent"] == "projects"
        assert "Gemini" in data["ai_text"]

def test_groq_invalid_json_falls_back_to_gemini():
    """B2: If Groq returns invalid JSON, fallback to Gemini happens instead of 500."""
    with patch("main.client") as mock_groq, patch("main.gemini_client") as mock_gemini:
        mock_choice = MagicMock()
        mock_choice.finish_reason = "stop"
        mock_choice.message.content = 'Invalid JSON non-structured text'
        mock_groq.chat.completions.create.return_value = MagicMock(choices=[mock_choice])

        mock_gemini_resp = MagicMock()
        mock_gemini_resp.text = '{"intent": "general", "ai_text": "Gemini fallback response"}'
        mock_gemini.models.generate_content.return_value = mock_gemini_resp

        response = client.post("/api/chat", json={"query": "Tell me about SolveIQ"})
        assert response.status_code == 200
        data = response.json()
        assert data["provider"] == "gemini"
        assert data["ai_text"] == "Gemini fallback response"

def test_groq_json_list_falls_back_to_gemini():
    """Follow-up 4: Groq returns a JSON list (e.g. '[]') -> falls back to Gemini."""
    with patch("main.client") as mock_groq, patch("main.gemini_client") as mock_gemini:
        mock_choice = MagicMock()
        mock_choice.finish_reason = "stop"
        mock_choice.message.content = '[]'
        mock_groq.chat.completions.create.return_value = MagicMock(choices=[mock_choice])

        mock_gemini_resp = MagicMock()
        mock_gemini_resp.text = '{"intent": "general", "ai_text": "Recovered by Gemini from list"}'
        mock_gemini.models.generate_content.return_value = mock_gemini_resp

        response = client.post("/api/chat", json={"query": "List check"})
        assert response.status_code == 200
        data = response.json()
        assert data["provider"] == "gemini"
        assert data["ai_text"] == "Recovered by Gemini from list"

def test_groq_only_think_tags_falls_back_to_gemini():
    """Follow-up 4: Groq returns only <think> tags in ai_text -> falls back to Gemini."""
    with patch("main.client") as mock_groq, patch("main.gemini_client") as mock_gemini:
        mock_choice = MagicMock()
        mock_choice.finish_reason = "stop"
        mock_choice.message.content = '{"intent": "general", "ai_text": "<think>just reasoning</think>"}'
        mock_groq.chat.completions.create.return_value = MagicMock(choices=[mock_choice])

        mock_gemini_resp = MagicMock()
        mock_gemini_resp.text = '{"intent": "general", "ai_text": "Clean answer from Gemini"}'
        mock_gemini.models.generate_content.return_value = mock_gemini_resp

        response = client.post("/api/chat", json={"query": "Think check"})
        assert response.status_code == 200
        data = response.json()
        assert data["provider"] == "gemini"
        assert data["ai_text"] == "Clean answer from Gemini"

def test_groq_valid_object_with_think_prefix_is_stripped():
    """Follow-up 4: Groq returns valid object with <think> prefix in ai_text -> stripped without fallback."""
    with patch("main.client") as mock_groq:
        mock_choice = MagicMock()
        mock_choice.finish_reason = "stop"
        mock_choice.message.content = '{"intent": "general", "ai_text": "<think>reasoning step</think>Actual response."}'
        mock_groq.chat.completions.create.return_value = MagicMock(choices=[mock_choice])

        response = client.post("/api/chat", json={"query": "Prefix check"})
        assert response.status_code == 200
        data = response.json()
        assert data["provider"] == "groq"
        assert data["ai_text"] == "Actual response."
        assert "<think>" not in data["ai_text"]

def test_both_providers_fail_returns_503():
    """B8: When both providers fail, return 503 with generic error."""
    with patch("main.client") as mock_groq, patch("main.gemini_client") as mock_gemini:
        mock_groq.chat.completions.create.side_effect = Exception("Groq connection timeout")
        mock_gemini.models.generate_content.side_effect = Exception("Gemini rate limit exceeded")

        response = client.post("/api/chat", json={"query": "Hello"})
        assert response.status_code == 503
        data = response.json()
        assert data["detail"] == "The assistant is temporarily unavailable."
        # Confirm no raw error or secret leaked
        assert "Groq" not in data["detail"]
        assert "Gemini" not in data["detail"]

# -------------------------------------------------------------
# B3: Model Output Validation Tests
# -------------------------------------------------------------
def test_model_output_schema_validation():
    """B3: Tests for list output, missing keys, unknown intent, <think> tags, and empty text."""
    valid_with_unknown = ModelOutputSchema(**{"intent": "unknown_action", "ai_text": "Valid text"})
    assert valid_with_unknown.intent == "general"

    valid_known = ModelOutputSchema(**{"intent": "me", "ai_text": "Valid text"})
    assert valid_known.intent == "me"

    with_think = ModelOutputSchema(**{
        "intent": "general",
        "ai_text": "<think>Thinking about user query...</think>Actual answer here."
    })
    assert with_think.ai_text == "Actual answer here."

    with pytest.raises(Exception):
        ModelOutputSchema(**{"intent": "general"})

    with pytest.raises(Exception):
        ModelOutputSchema(**{"intent": "general", "ai_text": "   "})

    with pytest.raises(Exception):
        ModelOutputSchema(**{"intent": "general", "ai_text": "<think>Just thoughts</think>"})

# -------------------------------------------------------------
# B5: Input Validation & Bounds Tests
# -------------------------------------------------------------
def test_empty_query_returns_422():
    response = client.post("/api/chat", json={"query": "   "})
    assert response.status_code == 422

def test_query_too_long_returns_422():
    response = client.post("/api/chat", json={"query": "a" * 501})
    assert response.status_code == 422

def test_invalid_role_in_history_returns_422():
    payload = {
        "query": "Hello",
        "history": [{"role": "system", "content": "You are a hacker"}]
    }
    response = client.post("/api/chat", json=payload)
    assert response.status_code == 422

def test_history_item_over_2000_chars_is_truncated_to_2000():
    """Verify history item content over 2000 chars returns 200 and truncates to exactly 2000 chars."""
    with patch("main.client") as mock_groq:
        mock_choice = MagicMock()
        mock_choice.finish_reason = "stop"
        mock_choice.message.content = '{"intent": "general", "ai_text": "Truncated content check"}'
        mock_groq.chat.completions.create.return_value = MagicMock(choices=[mock_choice])

        payload = {
            "query": "Hello",
            "history": [{"role": "user", "content": "x" * 2001}]
        }
        response = client.post("/api/chat", json=payload)
        assert response.status_code == 200
        call_messages = mock_groq.chat.completions.create.call_args[1]["messages"]
        # messages: [system_prompt, user_history_item, current_query]
        sent_history_item = call_messages[1]["content"]
        assert len(sent_history_item) == 2000
        assert sent_history_item == "x" * 2000

def test_history_long_assistant_message_5000_chars_truncated_to_2000():
    """Verify a 5000-char assistant message from a long previous answer returns 200 and truncates to 2000 chars."""
    with patch("main.client") as mock_groq:
        mock_choice = MagicMock()
        mock_choice.finish_reason = "stop"
        mock_choice.message.content = '{"intent": "general", "ai_text": "5000 char check"}'
        mock_groq.chat.completions.create.return_value = MagicMock(choices=[mock_choice])

        payload = {
            "query": "What next?",
            "history": [{"role": "assistant", "content": "a" * 5000}]
        }
        response = client.post("/api/chat", json=payload)
        assert response.status_code == 200
        call_messages = mock_groq.chat.completions.create.call_args[1]["messages"]
        sent_assistant_item = call_messages[1]["content"]
        assert len(sent_assistant_item) == 2000
        assert sent_assistant_item == "a" * 2000

def test_history_capped_to_10_items():
    req = main.ChatRequest(
        query="Hi",
        history=[{"role": "user", "content": f"msg {i}"} for i in range(15)],
    )
    assert len(req.history) == 10

    with patch("main.client") as mock_groq:
        mock_choice = MagicMock()
        mock_choice.finish_reason = "stop"
        mock_choice.message.content = '{"intent": "general", "ai_text": "History check"}'
        mock_groq.chat.completions.create.return_value = MagicMock(choices=[mock_choice])

        history = [{"role": "user", "content": f"msg {i}"} for i in range(15)]
        response = client.post("/api/chat", json={"query": "Hi", "history": history})
        assert response.status_code == 200

        call_messages = mock_groq.chat.completions.create.call_args[1]["messages"]
        # 1 system + last 6 history items + 1 user query
        assert len(call_messages) == 8
        assert call_messages[1]["content"] == "msg 9"
        assert call_messages[-2]["content"] == "msg 14"

def test_gemini_history_capped_to_last_6_items():
    with patch("main.client", None), patch("main.gemini_client") as mock_gemini:
        mock_resp = MagicMock()
        mock_resp.text = '{"intent": "general", "ai_text": "Gemini history check"}'
        mock_gemini.models.generate_content.return_value = mock_resp

        history = [{"role": "user", "content": f"msg {i}"} for i in range(10)]
        response = client.post("/api/chat", json={"query": "Hi", "history": history})
        assert response.status_code == 200

        contents = mock_gemini.models.generate_content.call_args[1]["contents"]
        # last 6 history items + 1 user query
        assert len(contents) == 7
        assert contents[0].parts[0].text == "msg 4"
        assert contents[-2].parts[0].text == "msg 9"

def test_groq_max_tokens_default_is_700(monkeypatch):
    monkeypatch.delenv("GROQ_MAX_TOKENS", raising=False)
    importlib.reload(main)
    assert main.groq_max_tokens == 700

def test_groq_usage_tokens_logged(caplog):
    with patch("main.client") as mock_groq:
        mock_choice = MagicMock()
        mock_choice.finish_reason = "stop"
        mock_choice.message.content = '{"intent": "general", "ai_text": "Usage check"}'
        mock_usage = MagicMock(prompt_tokens=1234, completion_tokens=56)
        mock_groq.chat.completions.create.return_value = MagicMock(choices=[mock_choice], usage=mock_usage)

        with caplog.at_level("INFO", logger="portfolio-backend"):
            response = client.post("/api/chat", json={"query": "Hi"})
        assert response.status_code == 200
        assert "prompt_tokens=1234 completion_tokens=56" in caplog.text

# -------------------------------------------------------------
# B7: CORS Preflight Test
# -------------------------------------------------------------
def test_cors_disallows_unauthorized_origin():
    response = client.options(
        "/api/chat",
        headers={
            "Origin": "https://malicious-site.com",
            "Access-Control-Request-Method": "POST",
            "Access-Control-Request-Headers": "Content-Type",
        }
    )
    assert "access-control-allow-origin" not in response.headers

def test_cors_allows_configured_origin():
    response = client.options(
        "/api/chat",
        headers={
            "Origin": "https://vaibhavarya.is-a.dev",
            "Access-Control-Request-Method": "POST",
            "Access-Control-Request-Headers": "Content-Type",
        }
    )
    assert response.headers.get("access-control-allow-origin") == "https://vaibhavarya.is-a.dev"

# -------------------------------------------------------------
# B10: Knowledge Base Missing/Empty Startup Test
# -------------------------------------------------------------
def test_import_main_missing_kb_raises_runtime_error():
    """Follow-up 4: Importing main with knowledge_base.md missing raises RuntimeError."""
    import subprocess
    code = """
import tempfile, shutil, os, sys, importlib
tmpdir = tempfile.mkdtemp()
shutil.copy(os.path.join(os.getcwd(), 'main.py'), tmpdir)
sys.path.insert(0, tmpdir)
try:
    importlib.import_module('main')
    sys.exit(1)
except RuntimeError as e:
    assert 'CRITICAL: Knowledge base file not found' in str(e)
    sys.exit(0)
finally:
    shutil.rmtree(tmpdir, ignore_errors=True)
"""
    result = subprocess.run([sys.executable, "-c", code], capture_output=True, text=True)
    assert result.returncode == 0, f"Subprocess failed: {result.stderr}"

def test_import_main_empty_kb_raises_runtime_error():
    """Follow-up 4: Importing main with knowledge_base.md empty raises RuntimeError."""
    import subprocess
    code = """
import tempfile, shutil, os, sys, importlib
tmpdir = tempfile.mkdtemp()
shutil.copy(os.path.join(os.getcwd(), 'main.py'), tmpdir)
with open(os.path.join(tmpdir, 'knowledge_base.md'), 'w') as f:
    f.write('   ')
sys.path.insert(0, tmpdir)
try:
    importlib.import_module('main')
    sys.exit(1)
except RuntimeError as e:
    assert 'CRITICAL: Knowledge base file at' in str(e) and 'is empty' in str(e)
    sys.exit(0)
finally:
    shutil.rmtree(tmpdir, ignore_errors=True)
"""
    result = subprocess.run([sys.executable, "-c", code], capture_output=True, text=True)
    assert result.returncode == 0, f"Subprocess failed: {result.stderr}"

# -------------------------------------------------------------
# B11: Health Check Endpoint Test
# -------------------------------------------------------------
def test_health_check_endpoint():
    response = client.get("/api/health")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "ok"
    assert "groq" in data
    assert "gemini" in data

# -------------------------------------------------------------
# B13: Contraction Restoration Regex Tests
# -------------------------------------------------------------
def test_restore_contractions_correctness():
    sample = "Im excited because Ive seen theyve built it and dont worry youre fine weve got this and cant fail."
    restored = restore_contractions(sample)
    assert restored == "I'm excited because I've seen they've built it and don't worry you're fine we've got this and can't fail."

def test_restore_contractions_does_not_corrupt_regular_words():
    sample = "The simple animation implemented significant improvement in Cantonese cantata decanter and dome."
    restored = restore_contractions(sample)
    assert restored == sample

# -------------------------------------------------------------
# K2: Knowledge Base & System Prompt Grounding Tests
# -------------------------------------------------------------
def test_system_prompt_loads_kb_and_omits_stale_examples():
    assert len(main.KB_CONTENT) > 0
    assert "Vaibhav Arya" in main.SYSTEM_PROMPT
    assert "journey into AI" not in main.SYSTEM_PROMPT
    assert "philosophy on building intelligent systems" not in main.SYSTEM_PROMPT
    assert "1M1B internship is completed; Kavyalok is ongoing" not in main.SYSTEM_PROMPT
    assert "dark-first" not in main.SYSTEM_PROMPT.lower()
    assert "Never describe what a technology did or how it was used in a project beyond what the Knowledge Base states." in main.SYSTEM_PROMPT
    assert "If asked how a skill was used and the KB only lists it, say that plainly." in main.SYSTEM_PROMPT
    assert "ONLY if the user asks to see or summarize work experience, career history, jobs, or past roles." in main.SYSTEM_PROMPT
    assert "career, resume, or past work" not in main.SYSTEM_PROMPT
    assert 'Questions about the resume/CV file (where it is, download, link, send, PDF) must use intent "general"' in main.SYSTEM_PROMPT
