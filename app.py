import asyncio
import os
from googletrans import Translator
from flask import Flask, render_template, request, jsonify

app = Flask(__name__)

def translate_text(text: str, target_language: str = 'hi') -> str:
    translator = Translator()
    try:
        translation = translator.translate(text, dest=target_language)
        if asyncio.iscoroutine(translation):
            translation = asyncio.run(translation)
        return translation.text
    except Exception as e:
        # Fallback if translation fails
        return f"[translation failed: {str(e)}] {text}"


@app.route('/')
def index():
    return render_template('index.html')


@app.route('/speech-to-text', methods=['POST'])
def speech_to_text():
    data = request.json or {}
    transcript = data.get('transcript', '').strip()
    if not transcript:
        return jsonify({'success': False, 'message': 'No transcript provided. Use browser microphone input.'}), 400

    return jsonify({'success': True, 'transcript': transcript})


@app.route('/translate', methods=['POST'])
def translate_endpoint():
    data = request.json or {}
    text = data.get('text', '').strip()
    if not text:
        return jsonify({'success': False, 'message': 'No text provided for translation.'}), 400

    try:
        hindi_text = translate_text(text, 'hi')
        sanskrit_text = translate_text(text, 'sa')
        return jsonify({'success': True, 'hindi': hindi_text, 'sanskrit': sanskrit_text})
    except Exception as ex:
        return jsonify({'success': False, 'message': str(ex)}), 500


if __name__ == '__main__':
    app.run(debug=True)