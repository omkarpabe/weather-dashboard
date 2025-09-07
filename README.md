# 🌤️ Weather Dashboard

A modern, responsive React weather application with real-time data and intelligent city search autocomplete.

![Weather Dashboard](https://img.shields.io/badge/React-18+-blue.svg)
![License](https://img.shields.io/badge/license-MIT-green.svg)
![Status](https://img.shields.io/badge/status-active-success.svg)

## ✨ Features

### 🔍 **Smart City Search**
- **Autocomplete suggestions** - Get real-time city suggestions as you type
- **Intelligent matching** - Find cities with partial names or alternative spellings
- **Detailed location info** - See state/region and country for each suggestion
- **Duplicate prevention** - Won't add the same location twice

### 🌍 **Multi-Location Support**
- **Up to 5 locations** - Track weather for multiple cities simultaneously
- **Default location** - Starts with Mumbai weather data
- **Easy management** - Add and remove locations with simple clicks
- **Local storage** - Your locations persist between sessions

### 🌡️ **Comprehensive Weather Data**
- **Real-time updates** - Current weather conditions from Open-Meteo API
- **Detailed metrics** - Temperature, humidity, wind speed, pressure, and more
- **Weather icons** - Visual representation of current conditions
- **Feels-like temperature** - Apparent temperature for better understanding

### 🎨 **Modern UI/UX**
- **Responsive design** - Works perfectly on desktop, tablet, and mobile
- **Glass-morphism effects** - Beautiful semi-transparent design elements
- **Smooth animations** - Hover effects and transitions throughout
- **Intuitive interface** - Clean, user-friendly design

## 🚀 Quick Start

### Prerequisites
- Node.js 14+ installed on your machine
- npm or yarn package manager

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/weather-dashboard.git
   cd weather-dashboard
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the development server**
   ```bash
   npm start
   ```

4. **Open your browser**
   Navigate to `http://localhost:3000` to see the app in action!

## 📱 Usage

### Adding Locations
1. **Type in the search box** - Start typing any city name (minimum 2 characters)
2. **Select from suggestions** - Click on any suggestion from the dropdown
3. **Or press Enter** - Search for your exact typed term
4. **View weather data** - The location will be added with current weather information

### Managing Locations
- **Remove locations** - Click the red 'X' button in the top-right corner of any weather card
- **Default location** - Mumbai is set as the default and cannot be removed
- **Maximum limit** - You can have up to 5 locations at once

### Keyboard Shortcuts
- **Enter** - Search for the currently typed city
- **Escape** - Close the suggestions dropdown

## 🛠️ Built With

- **React 18+** - Modern React with Hooks
- **CSS3** - Custom styling with advanced effects
- **Open-Meteo API** - Free weather data API
- **Geocoding API** - Location search and coordinates

## 📦 Project Structure

```
weather-dashboard/
├── public/
│   ├── icons/           # Weather condition icons
│   ├── index.html
│   └── ...
├── src/
│   ├── App.js          # Main React component
│   ├── App.css         # Styling and animations
│   ├── index.js        # React entry point
│   └── ...
├── package.json
└── README.md
```

## 🌐 Deployment

### Deploy to Vercel (Recommended)

1. **Install Vercel CLI**
   ```bash
   npm install -g vercel
   ```

2. **Deploy**
   ```bash
   vercel
   ```

3. **Follow the prompts** and your app will be live!

### Deploy to Netlify

1. **Build the project**
   ```bash
   npm run build
   ```

2. **Drag and drop** the `build` folder to [Netlify](https://netlify.com)

### Deploy to GitHub Pages

1. **Install gh-pages**
   ```bash
   npm install --save-dev gh-pages
   ```

2. **Add to package.json**
   ```json
   {
     "homepage": "https://yourusername.github.io/weather-dashboard",
     "scripts": {
       "predeploy": "npm run build",
       "deploy": "gh-pages -d build"
     }
   }
   ```

3. **Deploy**
   ```bash
   npm run deploy
   ```

## 🔧 Configuration

### API Endpoints
The app uses these free APIs:
- **Weather Data**: `https://api.open-meteo.com/v1/forecast`
- **Geocoding**: `https://geocoding-api.open-meteo.com/v1/search`

No API keys required! 🎉

### Customization
- **Default location**: Change in `App.js` line 36-50
- **Maximum locations**: Modify the limit in `App.js` line 117
- **Styling**: Update colors and effects in `App.css`

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- [Open-Meteo](https://open-meteo.com/) for providing free weather data
- [React](https://reactjs.org/) for the amazing framework
- Weather icons from the public domain

## 📞 Support

If you have any questions or run into issues, please open an issue on GitHub or contact the maintainer.

---

**Made with ❤️ and React**

*Happy weather tracking! 🌈*
