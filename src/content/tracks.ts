/** The 2026 tracks, until the 2027 list is final. The order is the order of the seals: software first, then hardware. */
export interface Track {
  /** The end of a link straight to the track, as in /themes#blockchain. */
  id: string;
  kind: 'software' | 'hardware';
  /** The name in lists. */
  short: string;
  name: string;
  goal: string;
  stack: string[];
  ideas: string[];
}

export const tracks: Track[] = [
  {
    id: 'web',
    kind: 'software',
    short: 'Web development',
    name: 'Web development',
    goal: 'To develop innovative web applications that provide engaging user experiences, leverage modern technologies, and incorporate advanced features like real-time data processing and responsive design.',
    stack: [
      'Front-end: HTML, CSS, JavaScript (ES6+), React/Angular, Tailwind CSS/SCSS, WebSockets',
      'Back-end: Node.js, Express.js, MongoDB/PostgreSQL, RESTful APIs/GraphQL',
      'Additional: Docker, Kubernetes, Firebase, WebRTC, Google Maps API, Stripe, Twilio',
    ],
    ideas: [
      'Real-time collaborative platform',
      'Augmented reality e-commerce',
      'Cross-platform progressive web app (PWA)',
    ],
  },
  {
    id: 'mobile',
    kind: 'software',
    short: 'Mobile apps',
    name: 'Mobile app development',
    goal: 'To create sophisticated mobile applications that provide rich user experiences, integrate with devices, and utilize advanced features such as AI, IoT, and real-time communication.',
    stack: [
      'Front-end: React Native, Flutter, JavaScript (ES6+), Dart',
      'Back-end: Firebase, AWS, Azure',
      'Additional: TensorFlow.js/Core ML, MQTT protocol, responsive design',
    ],
    ideas: [
      'AI-powered personal assistant',
      'Health monitoring and predictive analytics',
      'IoT-enabled smart home control system',
    ],
  },
  {
    id: 'data',
    kind: 'software',
    short: 'Data science and ML',
    name: 'Data science and machine learning',
    goal: 'To create predictive models, analyze large datasets, and implement sophisticated machine learning algorithms that can address real-world problems.',
    stack: [
      'Programming: Python, NumPy, Pandas, Scikit-Learn, TensorFlow, PyTorch',
      'Tools: Jupyter Notebook, Google Colab, Apache Spark',
      'Deployment: Flask, FastAPI, Docker',
      'Visualization: Matplotlib, Seaborn, Plotly',
    ],
    ideas: [
      'Natural language understanding (NLU) system',
      'Advanced image processing and augmented reality',
      'Predictive healthcare analytics',
    ],
  },
  {
    id: 'blockchain',
    kind: 'software',
    short: 'Blockchain',
    name: 'Blockchain and cryptography',
    goal: 'To explore the implementation of blockchain technology, smart contracts, and cryptographic techniques in real-world applications, ensuring security, scalability, and decentralization.',
    stack: [
      'Blockchain: Ethereum, Hyperledger, Solidity, Truffle, Remix',
      'Cryptography: Web3.js, CryptoJS, Bouncy Castle',
      'Storage: IPFS',
      'Additional: Stablecoins, smart contract auditing',
    ],
    ideas: [
      'Decentralized identity verification',
      'Supply chain transparency and tokenization',
      'Cross-border payments and remittances',
    ],
  },
  {
    id: 'innovation',
    kind: 'software',
    short: 'Open innovation',
    name: 'Open innovation',
    goal: 'To encourage participants to create innovative solutions to real-world challenges using any technology stack, focusing on scalability, sustainability, and user impact.',
    stack: [
      'Development: MERN/MEAN stack',
      'Cloud: AWS, Azure, Google Cloud',
      'IoT: MQTT, Raspberry Pi, Arduino',
      'AI: Google Cloud AI, IBM Watson, Microsoft Azure AI',
    ],
    ideas: [
      'Smart city management system',
      'Environmental impact analysis tool',
      'Smart agriculture solution',
    ],
  },
  {
    id: 'cities',
    kind: 'hardware',
    short: 'Smart cities and IoT',
    name: 'Smart cities and IoT solutions',
    goal: 'To develop hardware and software solutions that enhance urban living by leveraging IoT technologies, data analytics, and AI.',
    stack: [
      'Hardware: Raspberry Pi, Arduino, ESP32, sensors (temperature, humidity, motion), actuators, LoRa modules',
      'Software: MQTT, Node.js, Firebase, AWS IoT Core, React.js',
      'Cloud: AWS IoT, Microsoft Azure IoT Hub, Google Cloud IoT',
      'Data analytics: Python (Pandas, NumPy, Matplotlib)',
      'AI/ML: TensorFlow.js, PyTorch for predictive analytics',
    ],
    ideas: [
      'Smart traffic management system',
      'IoT-enabled waste management system',
      'Energy-efficient lighting system',
    ],
  },
  {
    id: 'health',
    kind: 'hardware',
    short: 'Connected healthcare',
    name: 'IoT-enabled healthcare and assistive technologies',
    goal: 'To create innovative tools that improve healthcare delivery, enable early diagnosis, and assist individuals with disabilities.',
    stack: [
      'Hardware: Wearables, Raspberry Pi, Arduino, ECG, SpO2 sensors',
      'Software: Python, TensorFlow, Flask, AWS HealthLake',
      'AI/ML: NLP for chatbots, predictive analytics, computer vision',
    ],
    ideas: ['AI-powered diagnostic tool', 'Wearable health monitor', 'Robotic assistive device'],
  },
  {
    id: 'wearables',
    kind: 'hardware',
    short: 'Safety wearables',
    name: 'Smart wearables for safety',
    goal: 'To create wearable devices that provide real-time monitoring, tracking, and emergency alert functionalities.',
    stack: [
      'Microcontrollers: Arduino Nano, ESP32',
      'Sensors: Accelerometers, GPS modules, GSM',
      'Power: Li-Po batteries, BLE for communication',
    ],
    ideas: ['Personal safety device', 'Fall detection system', 'Geofencing monitoring'],
  },
  {
    id: 'disaster',
    kind: 'hardware',
    short: 'Disaster management',
    name: 'Disaster management and emergency response',
    goal: 'To create tools and systems that improve disaster preparedness, response, and recovery.',
    stack: [
      'Hardware: Drones, IoT sensors, GPS trackers',
      'Software: Python, OpenCV, TensorFlow, Flask',
      'Communication: MQTT, Zigbee, satellite communication',
    ],
    ideas: [
      'IoT-based early warning system',
      'Drone-assisted disaster recovery',
      'Wearable emergency locator',
    ],
  },
  {
    id: 'agritech',
    kind: 'hardware',
    short: 'Agritech and rural',
    name: 'Agritech and rural innovation',
    goal: 'To develop solutions for precision farming, automated irrigation, and market access for rural communities.',
    stack: [
      'Hardware: IoT sensors, Arduino, drones',
      'Software: Node.js, Firebase, TensorFlow',
      'Communication: Zigbee, LoRa, Bluetooth',
    ],
    ideas: [
      'IoT-enabled precision farming',
      'Automated irrigation system',
      'Blockchain-based supply chain tracking',
    ],
  },
];
