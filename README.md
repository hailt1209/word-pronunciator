# Word Pronunciator

A beautiful and interactive web application that helps you practice word pronunciation. Enter a list of words, and the app will shuffle them randomly and pronounce each one using text-to-speech technology.

## Features

- **Random Shuffling**: Words are shuffled randomly each time you start
- **Text-to-Speech**: Uses the Web Speech API to pronounce words clearly with enhanced quality
- **Hidden Word Mode**: Words are hidden by default to test your spelling skills
- **AI-Powered Sentences**: Generate contextually accurate example sentences using OpenAI GPT
- **Keyboard Navigation**:
  - Press **Space** to repeat the current word
  - Press **Enter** to move to the next word
  - Press **G** to generate and hear an example sentence
  - Hold **S** to reveal the word spelling
  - Hold **H** to show the generated sentence
- **Smart Voice Selection**: Automatically uses high-quality premium voices when available
- **Beautiful UI**: Gradient design with smooth animations built with Tailwind CSS
- **Progress Tracking**: See which word you're on out of the total
- **Completion Screen**: Celebration message when you finish all words

## Technologies Used

- **React 19** - UI framework
- **TypeScript** - Type-safe development
- **Tailwind CSS v3** - Utility-first CSS framework
- **Lucide React** - Beautiful icon library
- **Web Speech API** - Browser-native text-to-speech
- **OpenAI GPT-3.5** - AI-powered sentence generation
- **Dictionary API** - Free dictionary for word definitions and examples

## Getting Started

### Prerequisites

- Node.js (v16 or higher)
- npm or yarn

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd word-pronunciator
```

2. Install dependencies:
```bash
npm install
```

3. Set up OpenAI API (Optional - for AI-generated sentences):
   - Get your API key from [OpenAI Platform](https://platform.openai.com/api-keys)
   - Create a `.env` file in the root directory:
   ```bash
   cp .env.example .env
   ```
   - Add your API key to `.env`:
   ```
   REACT_APP_OPENAI_API_KEY=your_api_key_here
   ```
   - **Note**: Without an API key, the app will fall back to dictionary examples or template sentences

4. Start the development server:
```bash
npm start
```

5. Open [http://localhost:3000](http://localhost:3000) to view it in your browser.

If port 3000 is already in use, you can specify a different port:
```bash
PORT=3001 npm start
```

## How to Use

1. **Enter Words**: Type or paste your words into the text area, one word per line
2. **Start**: Click "Shuffle & Start Speaking" to begin
3. **Listen**: The app will pronounce the first word automatically (word is hidden)
4. **Practice**:
   - Press **Space** or click "Repeat" to hear the word again
   - Press **G** or click "Sentence (G)" to generate and hear an example sentence
   - Hold **S** to peek at the word spelling
   - Hold **H** to see the generated sentence
5. **Navigate**: Press **Enter** or click "Next" to move to the next word
6. **Reset**: Click "Start Over" to enter a new list of words

### Keyboard Shortcuts

| Key | Action |
|-----|--------|
| **Space** | Repeat current word pronunciation |
| **Enter** | Move to next word |
| **G** | Generate and speak example sentence |
| **S** (hold) | Show word spelling (hidden feature) |
| **H** (hold) | Show generated sentence (hidden feature) |

## Available Scripts

### `npm start`

Runs the app in development mode. The page will reload when you make changes.

### `npm test`

Launches the test runner in interactive watch mode.

### `npm run build`

Builds the app for production to the `build` folder. The build is optimized for best performance.

## Browser Compatibility

This app uses the Web Speech API which is supported in:
- Chrome/Edge (full support)
- Safari (full support)
- Firefox (partial support)

## Contributing

Feel free to submit issues or pull requests if you have suggestions for improvements!

## License

This project was bootstrapped with [Create React App](https://github.com/facebook/create-react-app).
