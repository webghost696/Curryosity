const express = require('express');
const cors = require('cors');
const axios = require('axios');
require('dotenv').config();

const PORT = process.env.PORT || 4001;
const API_KEY = process.env.SPOONACULAR_API_KEY;
const API_KEY_COHEREAI = process.env.COHERE_API_KEY;
if (!API_KEY) {
    console.error("SPOONACULAR_API_KEY is not set in .env");
    process.exit(1);
}

const app = express();
const allowedOrigins = [
  'http://localhost:5173',
  'http://13.228.225.19',
  'http://18.142.128.26',
  'http://54.254.162.138'
];

app.use(cors({
  origin: function (origin, callback) {
    if (!origin) return callback(null, true);
    if (allowedOrigins.includes(origin)) {
      return callback(null, true);
    } else {
      return callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true
}));
app.use(express.json());

app.get('/recipes', async (req, res) => {
    const { ingredients } = req.query;
    if (!ingredients) {
        return res.status(400).json({ error: 'Ingredients parameter is required' });
    }
    try {
        const response = await axios.get(
            `https://api.spoonacular.com/recipes/findByIngredients?ingredients=${encodeURIComponent(ingredients)}&apiKey=${API_KEY}`
        );
        res.json(response.data);
    }
    catch(err) {
        console.error("There was an error fetching the data", err);
        res.status(500).json({ error: 'Failed to fetch recipes', details: err.message });
    }
});

app.get('/recipe/:id/info', async (req, res) => {
    const id = req.params.id;
    try {
        const response = await axios(`https://api.spoonacular.com/recipes/${id}/information?includeNutrition=false&apiKey=${API_KEY}`);
        res.send(response.data);
    }
    catch(err) {
        console.error("Something went wrong!", err);
    }
});

app.get('/recipe/:id/nutriVal', async (req, res) => {
    const id = req.params.id;
    try {
        const response = await axios(`https://api.spoonacular.com/recipes/${id}/nutritionWidget.json?apiKey=${API_KEY}`);
        res.send(response.data);
    }
    catch(err) {
        console.error("Something went wrong!", err);
    }
});

app.get('/recipe/:id/nutrichart', async (req, res) => {
    const id = req.params.id;
    try {
        const response = await axios(`https://api.spoonacular.com/recipes/${id}/nutritionLabel?apiKey=${API_KEY}`);
        res.send(response.data);
    }
    catch(err) {
        console.error("There was a problem fetching the data", err);
    }
});

app.get('/food/converse', async (req, res) => {
    const {text} = req.query;
    try {
        const response = await axios(`https://api.spoonacular.com/food/converse?text=${encodeURIComponent(text)}&apiKey=${API_KEY}`);
        res.send(response.data);
    }
    catch(err) {
        console.error("There was a problem in getting a response", err);
    }
});


app.get('/ask', async (req, res) => {
    const {formattedText} = req.query;
    
    try {
        const response = await axios.post(
            'https://api.cohere.ai/v1/generate',
            {
                model: 'command',
                prompt: formattedText,
                max_tokens: 30000,
                temperature: 0.7
            },
            {
                headers: {
                    'Authorization': `Bearer ${API_KEY_COHEREAI}`,
                    'Content-Type': 'application/json'
                }
            }
        );

        const aiReply = response.data.generations[0].text.trim();

        res.send({ reply: aiReply });
    }
    catch(err) {
        console.error("Error generating AI response:", err);
        res.status(500).send({ error: "AI service failed." });
    }
});

app.listen(4001, () => {
  console.log("Listening at port: 4001");
});
