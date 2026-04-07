document.addEventListener('DOMContentLoaded', function () {
    const input = document.getElementById('textInput');
    const result = document.getElementById('result');
    const showValueBtn = document.getElementById('showValueBtn');
    const micBtn = document.getElementById('micBtn');

    showValueBtn.addEventListener('click', async () => {
        const text = input.value.trim();
        if (!text) {
            result.textContent = 'Please enter something to translate.';
            return;
        }

        result.textContent = 'Translating...';

        try {
            const response = await fetch('/translate', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ text })
            });

            const data = await response.json();
            if (data.success) {
                const hindiText = data.hindi || data.translated || 'N/A';
                const sanskritText = data.sanskrit || 'N/A';
                result.innerHTML = `Hindi: ${hindiText}<br>Sanskrit: ${sanskritText}`;
            } else {
                result.textContent = `Translation error: ${data.message || 'Unknown error'}`;
            }
        } catch (error) {
            result.textContent = 'Translate request failed: ' + error.message;
        }
    });

    micBtn.addEventListener('click', async () => {
        if (!('webkitSpeechRecognition' in window || 'SpeechRecognition' in window)) {
            result.textContent = 'Speech recognition not supported in this browser.';
            return;
        }

        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        const recognition = new SpeechRecognition();
        recognition.lang = 'en-US';
        recognition.interimResults = false;
        recognition.maxAlternatives = 1;

        micBtn.disabled = true;
        micBtn.textContent = '🎙️';
        result.textContent = 'Listening...';

        recognition.onresult = async (event) => {
            const spokenText = event.results[0][0].transcript;
            input.value = spokenText;
            result.textContent = `Detected (client): ${spokenText}`;

            try {
                const res = await fetch('/speech-to-text', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ transcript: spokenText })
                });

                const data = await res.json();
                if (data.success) {
                    input.value = data.transcript;
                    result.textContent = `Validated by server: ${data.transcript}`;
                } else {
                    result.textContent = `Server error: ${data.message || 'Unknown'}.`;
                }
            } catch (err) {
                result.textContent = 'Server call failed: ' + err.message;
            }
        };

        recognition.onerror = (event) => {
            result.textContent = 'Speech recognition error: ' + event.error;
        };

        recognition.onend = () => {
            micBtn.disabled = false;
            micBtn.textContent = '🎙';
        };

        recognition.start();
    });
});