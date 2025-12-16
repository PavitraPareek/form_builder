const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const bodyParser = require('body-parser');

const app = express();
app.use(cors());
app.use(bodyParser.json());



// Connect to MongoDB
mongoose.connect('mongodb://127.0.0.1:27017/noCodeForms')
  .then(() => console.log('MongoDB connected successfully'))
  .catch(err => console.log('MongoDB connection error:', err));

const formSchema = new mongoose.Schema({
    title: String,
    fields: [
        {
            id: String, 
            type: { type: String }, // text, radio, checkbox, dropdown
            label: String,
            options: [String],      // for radio, checkbox, dropdown
            required: Boolean
        }
    ],
    style: {
        color: String,
        font: String,
        layout: String           // vertical or horizontal
    },
    createdAt: { type: Date, default: Date.now }
});

const Form = mongoose.model('Form', formSchema);


const responseSchema = new mongoose.Schema({
    formId: { type: mongoose.Schema.Types.ObjectId, ref: 'Form' },
    answers: mongoose.Schema.Types.Mixed,
    submittedAt: { type: Date, default: Date.now }
});

const Response = mongoose.model('Response', responseSchema);


app.post('/api/forms', async (req, res) => {
    try {
        const form = new Form(req.body);
        await form.save();
        res.status(201).json(form);
    } catch(err) {
        res.status(400).json({ error: err.message });
    }
});

app.get('/api/forms', async (req, res) => {
    try {
        const forms = await Form.find();
        res.json(forms);
    } catch(err) {
        res.status(500).json({ error: err.message });
    }
});

app.post('/api/forms/:id/responses', async (req, res) => {
    try {
        const response = new Response({
            formId: req.params.id,
            answers: req.body.answers
        });
        await response.save();
        res.status(201).json(response);
    } catch(err) {
        res.status(400).json({ error: err.message });
    }
});

app.get('/api/forms/:id/responses', async (req, res) => {
    try {
        const responses = await Response.find({ formId: req.params.id });
        res.json(responses);
    } catch(err) {
        res.status(500).json({ error: err.message });
    }
});

const PORT = 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
