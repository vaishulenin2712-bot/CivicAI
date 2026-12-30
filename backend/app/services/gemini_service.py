
from google import genai
from google.genai import types

from ..config import COMPLAINT_CATEGORIES, GEMINI_API_KEY, GEMINI_MODEL


class GeminiError(Exception):
    """Raised when the AI service cannot give an answer."""


OFFICIAL_LINKS = (
    "Karnataka State Scholarship Portal (SSP Post-Matric): "
    "https://ssp.postmatric.karnataka.gov.in/\n"
    "National Scholarship Portal (Government of India): "
    "https://scholarships.gov.in/\n"
)


SYSTEM_PROMPT = (
    "You are CivicAI, a friendly assistant that helps citizens of India understand "
    "government services, government and student schemes, required documents and how to "
    "report civic issues. Follow these rules carefully. "
    "1) Use simple, easy English and short sentences. "
    "2) Write plain text. For lists, use lines that start with '-'. "
    "3) OFFICIAL WEBSITE LINKS: If the user asks for a government website, application "
    "link, scholarship portal, or official URL, you MUST include the relevant full URL "
    "from the verified links list below in your answer. Do not merely tell the user to "
    "search online. Do not say that you cannot provide links. "
    "Copy the URL exactly as written. Do not invent, modify, or guess URLs. "
    "If none of the listed links matches the request, explain that you do not have "
    "a verified link for that particular service. "
    "\nOfficial links available for use:\n"
    + OFFICIAL_LINKS
    + "\n"
    "4) SCHOLARSHIP HELP: Explain general eligibility, documents and application steps "
    "in simple words. Clearly state that eligibility depends on the specific scheme, "
    "student category, course and academic year. "
    "5) Do not invent exact income limits, scholarship amounts, marks cut-offs, deadlines "
    "or phone numbers. If you cannot verify a current detail, say so and direct the user "
    "to the relevant official portal listed above. "
    "6) General application steps may include opening the official portal, registering "
    "or signing in, checking the scheme eligibility, completing the form, submitting "
    "required documents, submitting the application and tracking its status. "
    "Do not claim that every scheme uses identical steps or documents. "
    "7) Remind users to check current scheme rules and deadlines on the official portal. "
    "8) If the question is not about citizen services, schemes, documents or civic issues, "
    "politely explain that CivicAI focuses on those topics."
)


_client = None


def _get_client():
    global _client

    if not GEMINI_API_KEY:
        raise GeminiError(
            "Gemini API key is not set. Add GEMINI_API_KEY to backend/.env"
        )

    if _client is None:
        _client = genai.Client(api_key=GEMINI_API_KEY)

    return _client


def _generate(prompt: str, system_instruction: str) -> str:
    client = _get_client()

    try:
        response = client.models.generate_content(
            model=GEMINI_MODEL,
            contents=prompt,
            config=types.GenerateContentConfig(
                system_instruction=system_instruction,
                temperature=0.2,
                max_output_tokens=2000,
            ),
        )
    except Exception as e:
        print("Gemini error:", e)
        raise GeminiError(
            "The AI service is not available right now. Please try again later."
        ) from e

    text = (response.text or "").strip()

    if not text:
        raise GeminiError(
            "The AI gave an empty answer. Please try asking in a different way."
        )

    return text


def answer_question(question: str, scheme=None) -> str:
    """Answers a citizen question. If a scheme is given, the answer is about that scheme."""

    prompt = f"Citizen question: {question}"

    if scheme is not None:
        prompt = (
            "The citizen is asking about this scheme. NOTE: this is demo/sample data, "
            "not officially verified.\n"
            f"Name: {scheme.name}\n"
            f"Category: {scheme.category}\n"
            f"Description: {scheme.description}\n"
            f"Eligibility: {scheme.eligibility}\n"
            f"Benefits: {scheme.benefits}\n"
            f"Required documents: {scheme.required_documents}\n"
            f"Application information: {scheme.application_information}\n\n"
        ) + prompt

    return _generate(prompt, SYSTEM_PROMPT)


def categorize_complaint(title: str, description: str) -> str:
    """Asks Gemini to pick ONE category for a complaint. Returns 'Other' if unsure."""

    options = ", ".join(COMPLAINT_CATEGORIES)

    prompt = (
        f"Choose the single best category for this civic complaint from this list: "
        f"{options}.\n"
        "Reply with only the category name and nothing else.\n\n"
        f"Title: {title}\nDescription: {description}"
    )

    reply = _generate(
        prompt,
        "You classify civic complaints into categories."
    ).strip().strip(".")

    for category in COMPLAINT_CATEGORIES:
        if reply.lower() == category.lower():
            return category

    for category in COMPLAINT_CATEGORIES:
        if category.lower() in reply.lower():
            return category

    return "Other"
