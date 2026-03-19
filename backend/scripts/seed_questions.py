"""
Seed script for NeuroPath MongoDB Cloud.
Connects to: neuro-app cluster → test database → questions collection

SAFE: Only adds questions that don't already exist (checks by text field).
Your existing 26 questions are preserved.

Usage:
  python scripts/seed_questions.py

Or set MONGO_URI env var to override.
"""
import asyncio
import os
from motor.motor_asyncio import AsyncIOMotorClient

# Your MongoDB Cloud connection (from .env)
MONGO_URI = os.getenv(
    "MONGO_URI",
    "mongodb+srv://admin_db_user:B7rAnbyTbqby1Zp0@neuro-app.iooab2u.mongodb.net/?retryWrites=true&w=majority"
)
DB_NAME = os.getenv("DATABASE_NAME", "test")

# ---------- OPTIONS PER CATEGORY ----------
FREQ_OPTIONS = ["Never", "Rarely", "Sometimes", "Often"]
ASD_OPTIONS = ["Not at all", "A little", "Very much", "Extremely"]

# ---------- ALL QUESTIONS (from the full screening document) ----------

ADHD_QUESTIONS = [
    "How often do you have trouble wrapping up the final details of a project, once the challenging parts have been done?",
    "Do you have difficulty getting things in order with tasks that require organisation?",
    "Do you have problems remembering appointments or obligations?",
    "Do you find it difficult to put your ideas on paper?",
    "When you have a task that requires a lot of thought, how often do you avoid or delay getting started?",
    "How often do you fidget or squirm with your hands or feet when you have to sit down for a long time?",
    "How often do you feel overly active and compelled to do things, like you were driven by a motor?",
    "How often do you make careless mistakes when you have to work on a boring or difficult project?",
    "How often do you have difficulty keeping your attention when you are doing boring or repetitive work?",
    "How often do you have difficulty concentrating on what people say to you, even when they are speaking to you directly?",
    "How often do you misplace or have difficulty finding things at home or at work?",
    "How often are you distracted by activity or noise around you?",
    "How often do you leave your seat in meetings or other situations in which you are expected to remain seated?",
    "How often do you feel restless or fidgety?",
    "How often do you have difficulty unwinding and relaxing when you have time to yourself?",
    "How often do you find yourself talking too much when you are in social situations?",
    "When you're in a conversation, how often do you find yourself finishing the sentences of the people you are talking to before they can finish them themselves?",
    "How often do you have difficulty waiting your turn in situations when turn taking is required?",
    "How often do you interrupt others when they are busy?",
]

ASD_QUESTIONS = [
    "I prefer sticking to a specific routine or schedule in my daily life.",
    "I find it challenging to understand the emotions and intentions of others.",
    "I tend to have intense interests or hobbies that I dedicate a lot of time to.",
    "I often prefer spending time alone rather than being in social settings.",
    "I have difficulty adapting to changes in plans or unexpected events.",
    "I find it challenging to make small talk or engage in casual conversations.",
    "I am highly sensitive to sensory stimuli like noise, light, or textures.",
    "I prefer following a specific order or sequence when performing tasks or activities.",
    "I tend to take things literally and have difficulty understanding sarcasm or humor.",
    "I have a strong attention to detail and notice things that others often miss.",
    "I find it challenging to navigate and understand social dynamics in groups.",
    "I prefer having a predictable and structured environment in my daily life.",
    "I have specific routines or rituals that I follow to feel more comfortable.",
    "I am highly focused on my own thoughts and ideas.",
    "I have a strong preference for order and organisation in my surroundings.",
    "I find it difficult to understand and express my emotions effectively.",
    "I have a tendency to hyperfocus on specific tasks or activities.",
    "I prefer communicating in written form rather than verbally.",
    "I have a heightened sensitivity to certain tastes, textures, or smells.",
    "I find it challenging to initiate or maintain friendships or relationships.",
    "I enjoy spending time engaged in repetitive or specialised activities.",
    "I have a strong need for consistency in my routines.",
    "I tend to have difficulty understanding social cues and norms.",
    "I have a strong attention to patterns or details in my environment.",
    "I find it challenging to multitask or switch between different tasks or activities.",
]

DYSCALCULIA_QUESTIONS = [
    "Do you have a poor understanding of +, -, ÷ and ×, or may confuse these mathematical symbols?",
    "Do you have trouble learning and understanding reasoning methods and multi-step calculation procedures?",
    "Do you have difficulty with addition, subtraction, multiplication and division or find it difficult to understand the words 'plus', 'add', and 'add-together'?",
    "Do you have difficulty remembering times tables?",
    "Do you find it difficult to do calculations in your head?",
    "Do you have trouble with a calculator due to difficulties in the process of inputting numbers?",
    "Do you reverse or mix up numbers?",
    "Do you have difficulty with measuring time and judging the passing of time?",
    "Do you have difficulty with everyday tasks involving numbers (e.g., counting money)?",
    "Do you have difficulty keeping scores during games?",
    "Do you find it difficult to understand financial planning or budgeting, sometimes even at a basic level?",
    "Do you find it difficult to grasp and remember mathematical concepts, rules, formulae, and sequences?",
    "Do you have a poor sense of direction (i.e., north, south, east, and west)?",
    "Do you have difficulty estimating the measurement of an object or distance?",
    "Do you have significant anxiety about doing maths and using mathematical devices?",
    "If you close your eyes, can you imagine the numbers 1 through 9 on a line?",
    "Do you have difficulty counting using your fingers?",
    "Do you have difficulty with number bonds (e.g., recognising that 10 is made up of 9 and 1)?",
]

DYSPRAXIA_QUESTIONS = [
    "Are you ever clumsy or awkward in movement or in handling things?",
    "Do you find that you do some things left-handed and other things right-handed?",
    "Do you have difficulties throwing and catching, even with quite a large ball?",
    "Are you more sensitive to touch than other people?",
    "Do you find that you forget tasks easily even though you learnt them the previous day?",
    "Do you have any reading and writing difficulties?",
    "Is your handwriting messy?",
    "Do you get lost easily when meeting at a new location?",
    "Did it take you longer to learn to tie your shoelaces than other people?",
    "Do you have difficulties in answering simple questions, even though you know the answer?",
    "Do people find you hard to understand at times?",
    "Have you ever had difficulties with phobias and obsessive behaviour?",
    "Do you get frustrated and impatient very quickly with daily tasks?",
    "How do you find performing certain physical activities?",
    "How do you find keeping good body posture?",
]

DYSLEXIA_QUESTIONS = [
    "Do you often struggle with reading words accurately (e.g., sometimes using the wrong sounds in a word)?",
    "Do you find it challenging to decode or sound out unfamiliar words?",
    "Do you have difficulty remembering sight words or common word patterns?",
    "Do you frequently mix up or reverse letters or numbers?",
    "Do you find it hard to follow the sequence of letters or sounds in words?",
    "Do you struggle with spelling, even with common words?",
    "Do you find it difficult to read aloud fluently and smoothly?",
    "Do you experience persistent difficulty with reading comprehension?",
    "Do you often need to reread sentences or passages to understand them?",
    "Do you have trouble organizing thoughts and ideas in writing?",
    "Do you find it challenging to remember and accurately recall information read in books or articles?",
    "Do you have difficulty with time management or completing reading assignments within the given timeframe?",
    "Do you experience anxiety or frustration when faced with reading tasks?",
    "Do you avoid reading tasks or try to find ways to minimize reading requirements?",
    "Do you have a family history of reading difficulties or dyslexia?",
]


def build_all_questions():
    """Build the full list of question documents matching MongoDB schema."""
    all_q = []
    for text in ADHD_QUESTIONS:
        all_q.append({"text": text, "category": "ADHD", "options": FREQ_OPTIONS, "__v": 0})
    for text in ASD_QUESTIONS:
        all_q.append({"text": text, "category": "ASD", "options": ASD_OPTIONS, "__v": 0})
    for text in DYSCALCULIA_QUESTIONS:
        all_q.append({"text": text, "category": "Dyscalculia", "options": FREQ_OPTIONS, "__v": 0})
    for text in DYSPRAXIA_QUESTIONS:
        all_q.append({"text": text, "category": "Dyspraxia", "options": FREQ_OPTIONS, "__v": 0})
    for text in DYSLEXIA_QUESTIONS:
        all_q.append({"text": text, "category": "Dyslexia", "options": FREQ_OPTIONS, "__v": 0})
    return all_q


async def main():
    print(f"Connecting to MongoDB Cloud...")
    print(f"  URI: {MONGO_URI[:40]}...")
    print(f"  Database: {DB_NAME}")
    print()

    client = AsyncIOMotorClient(MONGO_URI)
    db = client[DB_NAME]

    # Ping to verify connection
    try:
        await db.command("ping")
        print("✅ Connected to MongoDB Cloud successfully!")
    except Exception as e:
        print(f"❌ Connection failed: {e}")
        client.close()
        return

    # Count existing questions
    existing_count = await db.questions.count_documents({})
    print(f"\nExisting questions in 'questions' collection: {existing_count}")

    # Get all existing question texts (normalised for comparison)
    existing_texts = set()
    async for doc in db.questions.find({}, {"text": 1}):
        # Normalise: strip whitespace, take first 50 chars for fuzzy matching
        text = doc.get("text", "").strip()
        existing_texts.add(text)
        # Also add a shortened version for fuzzy matching
        existing_texts.add(text[:50].lower().strip())

    # Build new questions and filter out existing ones
    all_questions = build_all_questions()
    new_questions = []
    for q in all_questions:
        text = q["text"].strip()
        short = text[:50].lower().strip()
        if text not in existing_texts and short not in existing_texts:
            new_questions.append(q)

    if new_questions:
        result = await db.questions.insert_many(new_questions)
        print(f"\n✅ Added {len(result.inserted_ids)} NEW questions")
    else:
        print(f"\n✅ All questions already exist — no new questions to add")

    # Print final counts per category
    print("\n--- Final question counts ---")
    total = 0
    for cat in ["ADHD", "ASD", "Dyscalculia", "Dyspraxia", "Dyslexia"]:
        count = await db.questions.count_documents({"category": cat})
        print(f"  {cat}: {count}")
        total += count
    other = await db.questions.count_documents({"category": {"$nin": ["ADHD", "ASD", "Dyscalculia", "Dyspraxia", "Dyslexia"]}})
    if other:
        print(f"  Other: {other}")
        total += other
    print(f"  TOTAL: {total}")

    client.close()
    print("\n✅ Done! Your questions collection is ready.")


if __name__ == "__main__":
    asyncio.run(main())
