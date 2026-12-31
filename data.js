/* Synthetic sample calls. No customer data: every call below was written for this demo
   to reproduce failure patterns seen in production voice agents. */
(function () {
  const CALLS = [
    {
      id: "c-001", language: "hi", script: "devanagari", version: "fix-08dec-hi",
      duration_s: 214, end_reason: "caller_hangup", slots_required: ["job", "city"],
      turns: [
        { t: 0.0, who: "bot", text: "नमस्ते, मैं रिया बोल रही हूँ। क्या मैं आपका नाम जान सकती हूँ?" },
        { t: 3.2, who: "user", text: "हाँ, मेरा नाम राहुल है।" },
        { t: 7.9, who: "bot", text: "राहुल जी, आप किस शहर से हैं?" },
        { t: 11.4, who: "user", text: "इंदौर से।" },
        { t: 15.0, who: "bot", text: "धन्यवाद। आप किस तरह का काम करते हैं?" },
        { t: 19.8, who: "user", text: "मैं दुकान पर काम करता हूँ।" },
        { t: 24.1, who: "bot", text: "क्षमा करें, मुझे समझ नहीं आया।" },
        { t: 27.6, who: "user", text: "दुकान, कपड़े की दुकान।" },
        { t: 31.9, who: "bot", text: "क्षमा करें, मुझे समझ नहीं आया।" },
        { t: 35.2, who: "user", text: "कपड़े बेचता हूँ।" },
        { t: 39.0, who: "bot", text: "क्षमा करें, मुझे समझ नहीं आया।" },
        { t: 47.4, who: "user", text: "हेलो? सुन रहे हैं?" },
        { t: 52.0, who: "bot", text: "जी, मैं सुन रही हूँ। आप किस तरह का काम करते हैं?" },
        { t: 56.3, who: "user", text: "मैंने बताया तो।" }
      ]
    },
    {
      id: "c-002", language: "hi-en", script: "latin", version: "fix-08dec-hi",
      duration_s: 168, end_reason: "bot_end", slots_required: ["job"],
      turns: [
        { t: 0.0, who: "bot", text: "Hi, main Riya bol rahi hoon. Aap kaunsa job dhundh rahe hain?" },
        { t: 5.1, who: "user", text: "Sales executive." },
        { t: 9.4, who: "bot", text: "Achha. Aap kitne saal se kaam kar rahe hain?" },
        { t: 13.8, who: "user", text: "Do saal." },
        { t: 18.2, who: "bot", text: "Theek hai. Aap kaunsa job dhundh rahe hain?" },
        { t: 22.5, who: "user", text: "Arre, sales executive bola na." },
        { t: 26.9, who: "bot", text: "Samajh gayi. Aap kaunsa job dhundh rahe hain?" },
        { t: 31.2, who: "user", text: "Sales. Executive." },
        { t: 36.0, who: "bot", text: "Dhanyavaad, aapka din shubh ho." }
      ]
    },
    {
      id: "c-003", language: "ta", script: "tamil", version: "fix-08dec-ta",
      duration_s: 240, end_reason: "caller_hangup", slots_required: ["job", "city"],
      turns: [
        { t: 0.0, who: "bot", text: "வணக்கம், நான் ரியா. உங்கள் பெயர் என்ன?" },
        { t: 4.2, who: "user", text: "என் பெயர் சுரேஷ்." },
        { t: 8.6, who: "bot", text: "சுரேஷ், நீங்கள் எந்த ஊரில் இருக்கிறீர்கள்?" },
        { t: 13.1, who: "user", text: "சேலம்." },
        { t: 17.5, who: "bot", text: "நன்றி. What kind of work do you do?" },
        { t: 22.8, who: "user", text: "நான் கடையில் வேலை செய்கிறேன்." },
        { t: 27.0, who: "bot", text: "புரிந்தது. உங்களுக்கு எந்த வேலை வேண்டும்?" },
        { t: 32.4, who: "user", text: "எனக்கு ஏன் இதெல்லாம் கேட்கிறீர்கள்?" },
        { t: 37.0, who: "bot", text: "சரி, நன்றி." },
        { t: 41.3, who: "user", text: "பதில் சொல்லுங்க?" }
      ]
    },
    {
      id: "c-004", language: "te", script: "telugu", version: "fix-14dec-te",
      duration_s: 190, end_reason: "caller_hangup", slots_required: ["job"],
      turns: [
        { t: 0.0, who: "bot", text: "నమస్కారం, నేను రియా. మీ పేరు ఏమిటి?" },
        { t: 3.9, who: "user", text: "నా పేరు మనోజ్." },
        { t: 8.1, who: "bot", text: "మనోజ్, మీరు ఏ పని చేస్తారు?" },
        { t: 12.6, who: "user", text: "నేను డ్రైవర్." },
        { t: 16.2, who: "system", text: "call reconnected" },
        { t: 16.9, who: "bot", text: "మనోజ్, మీరు ఏ పని చేస్తారు?" },
        { t: 21.4, who: "user", text: "డ్రైవర్ అని చెప్పాను." },
        { t: 25.8, who: "bot", text: "క్షమించండి, మీరు ఏ పని చేస్తారు?" },
        { t: 30.1, who: "user", text: "సరే, పెట్టండి." }
      ]
    },
    {
      id: "c-005", language: "kn", script: "kannada", version: "fix-13dec-kn",
      duration_s: 132, end_reason: "caller_hangup", slots_required: ["job", "city"],
      turns: [
        { t: 0.0, who: "bot", text: "ನಮಸ್ಕಾರ, ನಾನು ರಿಯಾ. ನಿಮ್ಮ ಹೆಸರು ಏನು?" },
        { t: 3.4, who: "user", text: "ನನ್ನ ಹೆಸರು ವಿಕಾಸ್." },
        { t: 7.8, who: "bot", text: "ವಿಕಾಸ್, ನೀವು ಯಾವ ಕೆಲಸ ಮಾಡುತ್ತೀರಿ?" },
        { t: 12.2, who: "user", text: "ನಾನು ಅಂಗಡಿಯಲ್ಲಿ ಕೆಲಸ ಮಾಡುತ್ತೇನೆ." },
        { t: 23.6, who: "user", text: "ಹಲೋ? ಯಾರೂ ಇಲ್ವಾ?" },
        { t: 28.0, who: "user", text: "ಸರಿ, ಇಡೀ." }
      ]
    },
    {
      id: "c-006", language: "en", script: "latin", version: "27/11-multilingual",
      duration_s: 305, end_reason: "bot_end", slots_required: ["job"],
      turns: [
        { t: 0.0, who: "bot", text: "Hello, I am Riya. May I know your name?" },
        { t: 3.6, who: "user", text: "It's Ambuj." },
        { t: 7.2, who: "bot", text: "Thanks Ambuj. What kind of work are you looking for?" },
        { t: 12.9, who: "user", text: "Warehouse work." },
        { t: 17.4, who: "bot", text: "Understood. Do you have any questions for me?" },
        { t: 22.8, who: "user", text: "Yes, how much does the course cost?" },
        { t: 27.5, who: "bot", text: "Understood. Do you have any questions for me?" },
        { t: 32.1, who: "user", text: "I asked about the fee." },
        { t: 37.0, who: "bot", text: "Thank you, have a good day." }
      ]
    },
    {
      id: "c-007", language: "hi", script: "devanagari", version: "fix-25dec-hi",
      duration_s: 176, end_reason: "bot_end", slots_required: ["job", "city"],
      turns: [
        { t: 0.0, who: "bot", text: "नमस्ते, मैं रिया बोल रही हूँ। आपका नाम क्या है?" },
        { t: 3.8, who: "user", text: "सुरेश।" },
        { t: 7.9, who: "bot", text: "सुरेश जी, आप कहाँ रहते हैं?" },
        { t: 12.3, who: "user", text: "जयपुर में।" },
        { t: 16.7, who: "bot", text: "आप किस तरह का काम करते हैं?" },
        { t: 21.2, who: "user", text: "मैं होटल में वेटर हूँ।" },
        { t: 26.0, who: "bot", text: "समझ गई। होटल का काम ठीक है। आपको किस शहर में काम चाहिए?" },
        { t: 31.5, who: "user", text: "जयपुर में ही।" },
        { t: 36.2, who: "bot", text: "ठीक है, धन्यवाद सुरेश जी। आपका दिन शुभ हो।" }
      ]
    }
  ];
  if (typeof window !== "undefined") window.CALLS = CALLS;
  if (typeof module !== "undefined" && module.exports) module.exports = { CALLS: CALLS };
})();
