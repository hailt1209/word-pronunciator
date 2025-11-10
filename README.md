# Word Pronunciator

A beautiful and interactive web application that helps you practice word pronunciation. Enter a list of words, and the app will shuffle them randomly and pronounce each one using text-to-speech technology.

## Features

- **Random Shuffling**: Words are shuffled randomly each time you start
- **Text-to-Speech**: Uses the Web Speech API to pronounce words clearly
- **Keyboard Navigation**: Press Enter to move to the next word
- **Repeat Function**: Replay the current word as many times as you need
- **Beautiful UI**: Gradient design with smooth animations built with Tailwind CSS
- **Progress Tracking**: See which word you're on out of the total
- **Completion Screen**: Celebration message when you finish all words

## Technologies Used

- **React 19** - UI framework
- **TypeScript** - Type-safe development
- **Tailwind CSS v3** - Utility-first CSS framework
- **Lucide React** - Beautiful icon library
- **Web Speech API** - Browser-native text-to-speech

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

3. Start the development server:
```bash
npm start
```

4. Open [http://localhost:3000](http://localhost:3000) to view it in your browser.

If port 3000 is already in use, you can specify a different port:
```bash
PORT=3001 npm start
```

## How to Use

1. **Enter Words**: Type or paste your words into the text area, one word per line
2. **Start**: Click "Shuffle & Start Speaking" to begin
3. **Listen**: The app will pronounce the first word automatically
4. **Navigate**: Press Enter or click "Next Word" to move to the next word
5. **Repeat**: Click "Repeat" to hear the current word again
6. **Reset**: Click "Start Over" to enter a new list of words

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
