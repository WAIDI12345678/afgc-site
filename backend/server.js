require('dotenv').config();
const express = require('express');
const path = require('path');
const Anthropic = require('@anthropic-ai/sdk');

const app = express();
const PORT = process.env.PORT || 3000;

// On initialise le client Claude
const client = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY
});

// Pour lire le JSON des requêtes
app.use(express.json());

// On sert les fichiers du dossier frontend
app.use(express.static(path.join(__dirname, '../frontend')));

// Route principale
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '../frontend/index.html'));
});

// Route du ChatBot IA
app.post('/api/chat', async (req, res) => {
  try {
    const { message } = req.body;

    const response = await client.messages.create({
      model: 'claude-haiku-4-5-20251001',
      max_tokens: 500,
      system: `Tu es l'assistant virtuel officiel de la plateforme AFGC SA 
      (Africaine des Garanties et du Cautionnement), une organisation basée au Bénin.
      Tu aides les utilisateurs à comprendre et utiliser la plateforme AFGC.
      La plateforme permet de : gérer son profil, payer sa cotisation annuelle, 
      faire des demandes de garantie bancaire, faire des demandes de cautionnement 
      de marché, accéder aux offres d'emploi et aux formations.
      Réponds toujours en français, de manière claire et concise.
      Si la question ne concerne pas la plateforme AFGC, redirige poliment 
      l'utilisateur vers les fonctionnalités disponibles.`,
      messages: [
        { role: 'user', content: message }
      ]
    });

    res.json({ 
      reply: response.content[0].text 
    });

  } catch (error) {
    console.error('Erreur API Claude:', error);
    res.status(500).json({ 
      reply: "Désolé, une erreur s'est produite. Veuillez réessayer." 
    });
  }
});

// Démarrage du serveur
app.listen(PORT, () => {
  console.log(`✅ Serveur AFGC démarré sur http://localhost:${PORT}`);
  console.log(`🤖 ChatBot IA connecté à Claude`);
});