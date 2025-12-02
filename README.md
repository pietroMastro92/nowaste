# 🍎 NoWaste - Tauri Desktop App

[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)
[![Tauri](https://img.shields.io/badge/Tauri-2.0-blue)](https://tauri.app/)
[![React](https://img.shields.io/badge/React-18-blue)](https://reactjs.org/)

**NoWaste** is a cross-platform desktop application built with Tauri that helps you reduce food waste, organize your pantry, and save money by tracking expiration dates and sending smart reminders.

## 🎯 Project Goals

- **Reduce Food Waste**: Track food expiration dates to prevent items from spoiling
- **Save Money**: Avoid buying duplicate items and throwing away expired food
- **Organize Pantry**: Keep your kitchen inventory organized and accessible
- **Smart Reminders**: Get notifications before items expire
- **Eco-Friendly**: Contribute to reducing environmental impact through better food management

## ✨ Features

- 📱 **User Authentication**: Secure login and registration system
- 🥘 **Food Item Tracking**: Add, edit, and manage food items with expiration dates
- 🔔 **Smart Notifications**: Customizable expiry warnings
- 📊 **Status Overview**: Visual dashboard showing fresh, expiring, and expired items
- 🔍 **Advanced Filtering**: Search and filter by category, status, and name
- 🌍 **Multi-language Support**: Available in English, Italian, Spanish, French, and German
- 🎨 **"Green & Pop" Design**: Modern, vibrant UI with a fresh aesthetic
- 🌓 **Dark Mode**: Switch between light and dark themes

## 🛠️ Technologies

- **[Tauri](https://tauri.app/)**: Lightweight, secure desktop framework
- **[React](https://reactjs.org/)**: Modern UI library
- **[TypeScript](https://www.typescriptlang.org/)**: Type-safe development
- **[Vite](https://vitejs.dev/)**: Fast build tool
- **[Tailwind CSS](https://tailwindcss.com/)**: Utility-first styling
- **[Zustand](https://github.com/pmndrs/zustand)**: State management
- **[Three.js](https://threejs.org/)**: 3D animations (IconBurst)

## 📋 Prerequisites

- **Node.js**: v18 or later
- **Rust**: Latest stable version
- **npm** or **yarn**: Package manager

## 🚀 Installation

1. **Clone the repository**:
   ```bash
   git clone https://github.com/pietroMastro92/nowaste.git
   cd nowaste
   git checkout tauri-version
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Run the development server**:
   ```bash
   npm run tauri dev
   ```

4. **Build for production**:
   ```bash
   npm run tauri build
   ```

## 📂 Project Structure

```
.
├── src/
│   ├── components/         # Reusable UI components
│   ├── pages/             # Application pages
│   │   ├── Auth/          # Login & Register
│   │   ├── Dashboard/     # Main dashboard
│   │   ├── AddItem/       # Add/Edit items
│   │   └── Settings/      # App settings
│   ├── services/          # Business logic
│   ├── store/             # Zustand state management
│   ├── i18n.tsx           # Internationalization
│   └── App.tsx            # Main app component
├── src-tauri/             # Tauri backend (Rust)
└── README.md
```

## 🎨 Design Philosophy

NoWaste uses a **"Green & Pop"** color scheme that reflects its environmental mission:
- 🟢 **Light Green Background**: Fresh, eco-friendly feel
- 🟩 **Vibrant Green Accents**: Energy and vitality
- 🔴 **Pop Red**: Urgent expiry warnings
- 🟡 **Pop Yellow**: Important highlights

## 🔐 Default Credentials

For testing purposes:
- **Email**: `admin@nowaste.com`
- **Password**: `Admin123!`

## 🌐 Supported Languages

- 🇬🇧 English
- 🇮🇹 Italiano
- 🇪🇸 Español
- 🇫🇷 Français
- 🇩🇪 Deutsch

## 📱 Platform Support

- ✅ Windows
- ✅ macOS
- ✅ Linux

## 🤝 Contributing

Contributions are welcome! Please:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/your-feature`)
3. Commit your changes (`git commit -m 'Add feature'`)
4. Push to the branch (`git push origin feature/your-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- Template based on [Tauri Shadcn Vite Template](https://github.com/Aero25x/tauri-shadcn-vite-template)
- Icons powered by [Lucide React](https://lucide.dev/)
- UI animations using Three.js

---

**Made with ♻️ to reduce food waste and save the planet**
