import asyncio
from motor.motor_asyncio import AsyncIOMotorClient

QUESTIONS = [
    {"id": 1, "text": "How often do you have trouble wrapping up the final details of a project?", "category": "ADHD", "options": ["Never", "Rarely", "Sometimes", "Often"]},
    {"id": 2, "text": "Do you find it difficult to read social cues?", "category": "ASD", "options": ["No, never", "Occasionally", "Frequently", "Always"]},
    {"id": 3, "text": "When reading, do words seem to move or blur?", "category": "Dyslexia", "options": ["Never", "Rarely", "Sometimes", "Often"]},
    {"id": 4, "text": "Do you struggle with basic arithmetic?", "category": "Dyscalculia", "options": ["Never", "Rarely", "Sometimes", "Often"]},
    {"id": 5, "text": "Do you bump into objects frequently?", "category": "Dyspraxia", "options": ["Never", "Rarely", "Sometimes", "Often"]},
]

MONGO_URI = "mongodb://localhost:27017/neuropath"
DB_NAME = "neuropath"


async def main():
    client = AsyncIOMotorClient(MONGO_URI)
    db = client[DB_NAME]
    await db.questions.delete_many({})
    await db.questions.insert_many(QUESTIONS)
    print("Seeded questions:", len(QUESTIONS))
    client.close()


if __name__ == "__main__":
    asyncio.run(main())
