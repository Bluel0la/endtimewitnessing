from sqlalchemy.orm import Session
from app.models.tract import Tract

SEED_TRACTS = [
    {
        "slug": "the-quiet-art-of-paying-attention",
        "title": "The quiet art of paying attention",
        "author": "Pastor Gideon",
        "date": "2026-12-10",
        "excerpt": "A small invitation to notice the presence of God in the ordinary, before the day asks for more.",
        "tags": ["prayer", "stillness", "devotion"],
        "cover_image": "/images/attention-desk.png",
        "cover_image_alt": "A sunlit writing desk with an open notebook and a cup of tea",
        "closing_note": "Take a quiet moment today. Where have you sensed grace in the ordinary?",
        "status": "published",
        "featured": True,
        "views": 148,
        "blocks": [
            {
                "type": "paragraph",
                "text": "Some mornings begin with a list. The small, insistent inventory of what needs doing before we have had the chance to ask how our soul is doing, or to listen for the still small voice that meets us at dawn.",
            },
            {
                "type": "heading",
                "text": "The practice of noticing",
            },
            {
                "type": "paragraph",
                "text": "Attention is not a resource to be optimized. In Scripture, it is a posture of worship: patient, open, and willing to be surprised by the faithfulness that has been here all along. When we hurry past the moment in front of us, we often hurry past the very place where God chose to meet us.",
            },
            {
                "type": "quote",
                "text": "“The ordinary is not a lesser thing. It is the place where our walk with God is actually lived.”",
            },
            {
                "type": "paragraph",
                "text": "A window left open. A verse read slowly without rushing to the next chapter. A brother or sister who remembers the prayer request you almost forgot to mention. These are not interruptions to a spiritual life; they are often the very material of it.",
            },
            {
                "type": "paragraph",
                "text": "Before you reach for the noise of the day, pause long enough to give thanks for one concrete mercy already in your hands. Gratitude slows the heart down to the speed of truth.",
            },
        ],
    },
    {
        "slug": "anchored-when-the-season-shifts",
        "title": "Anchored when the season shifts",
        "author": "Pastor Gideon",
        "date": "2026-12-04",
        "excerpt": "What it means to hold steady in faith when familiar landmarks move and the road ahead feels unfamiliar.",
        "tags": ["faith", "endurance", "hope"],
        "cover_image": "/images/coastal-path.png",
        "cover_image_alt": "A narrow path along a misty green coastline above the sea",
        "closing_note": "What promise of Scripture is anchoring your heart this week?",
        "status": "published",
        "featured": False,
        "views": 94,
        "blocks": [
            {
                "type": "paragraph",
                "text": "Every believer eventually walks a stretch of road where the scenery changes faster than expected. Plans rearrange themselves, certainties are tested, and the prayers we prayed with ease suddenly require deeper roots.",
            },
            {
                "type": "heading",
                "text": "Roots grow deeper in the wind",
            },
            {
                "type": "paragraph",
                "text": "It is tempting to assume that stability means nothing ever changes. Yet the Bible never promises unchanging circumstances; it promises an unchanging Savior. An anchor is not designed for calm harbours—it proves its worth when the tide pulls hard.",
            },
            {
                "type": "quote",
                "text": "“We have this hope as an anchor for the soul, firm and secure.” — Hebrews 6:19",
            },
            {
                "type": "paragraph",
                "text": "When the season shifts, three simple habits keep our footing clear:",
            },
            {
                "type": "list-item",
                "text": "Return to what God has already spoken, rather than guessing what He has not.",
            },
            {
                "type": "list-item",
                "text": "Stay planted in fellowship—isolation magnifies every shadow.",
            },
            {
                "type": "list-item",
                "text": "Take the next faithful step in front of you, even if you cannot see ten miles ahead.",
            },
            {
                "type": "paragraph",
                "text": "You do not need to have the whole map to walk in peace. You only need to know whose hand holds yours on the path.",
            },
        ],
    },
    {
        "slug": "a-room-of-ones-own-time",
        "title": "Making room for the secret place",
        "author": "Pastor Gideon",
        "date": "2026-11-27",
        "excerpt": "Small daily rhythms for guarding unhurried time with the Word, prayer, and honest reflection.",
        "tags": ["prayer", "scripture", "devotion"],
        "cover_image": "/images/quiet-room.png",
        "cover_image_alt": "A quiet morning still life with folded linen, a cup, and flowers",
        "closing_note": "Set aside fifteen unhurried minutes tomorrow morning—no phone, just the Word.",
        "status": "published",
        "featured": False,
        "views": 112,
        "blocks": [
            {
                "type": "paragraph",
                "text": "We rarely lose our devotional life in one dramatic decision. More often, it is crowded out by ten reasonable urgencies that each ask for just five minutes of our best attention.",
            },
            {
                "type": "heading",
                "text": "Guard the threshold",
            },
            {
                "type": "paragraph",
                "text": "Jesus Himself regularly withdrew to lonely places to pray. If the Son of God needed unhurried quiet with the Father, we should stop treating solitude as a luxury reserved for quieter seasons.",
            },
            {
                "type": "paragraph",
                "text": "Start smaller than your ambition. Fifteen honest, unhurried minutes with an open Bible and a quiet heart will nourish you far more than an hour you keep postponing until next week.",
            },
        ],
    },
    {
        "slug": "grace-for-the-unfinished-work",
        "title": "Grace for the unfinished work",
        "author": "Pastor Gideon",
        "date": "2026-11-19",
        "excerpt": "A short note for anyone tired of measuring their worth by how much they got done today.",
        "tags": ["grace", "faith", "stillness"],
        "cover_image": None,
        "cover_image_alt": None,
        "closing_note": "Rest tonight knowing He who began a good work in you is faithful to complete it.",
        "status": "published",
        "featured": False,
        "views": 67,
        "blocks": [
            {
                "type": "paragraph",
                "text": "There is a quiet exhaustion that comes from believing everything depends on your effort. Even in ministry and service, we can slip into thinking that God’s delight rises and falls with our productivity.",
            },
            {
                "type": "quote",
                "text": "“Being confident of this, that He who began a good work in you will carry it on to completion.” — Philippians 1:6",
            },
            {
                "type": "paragraph",
                "text": "Grace meets you in the middle of the sentence, not just at the finish line. Lay down the unfinished work tonight. Tomorrow’s mercies are already being prepared.",
            },
        ],
    },
]


def seed_if_empty(db: Session) -> None:
    if db.query(Tract).count() > 0:
        return
    for item in SEED_TRACTS:
        db.add(Tract(**item))
    db.commit()
