const express = require('express')
const dotenv = require('dotenv')
const mongoose = require('mongoose')
const connectDB = require('./db')

dotenv.config()

const app = express()
const PORT = process.env.PORT || 7000

connectDB()

const userSchema = new mongoose.Schema(
  {
    id: Number,
    first_name: String,
    last_name: String,
    email: String,
    gender: String,
    job_title: String,
  },
  { collection: 'data' },
)

const User = mongoose.model('User', userSchema)

app.get('/api/users', async (req, res) => {
  try {
    const users = await User.find()
    res.status(200).json(users)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
})

//sever side rendering(HTML page is generated on the server and then sent to the browser)
app.get('/users', async (req, res) => {
  const users = await User.find()
  const html = `
<ul>
${users.map((user) => `<li>${user.first_name}</li>`).join('')}
</ul>
`
  res.send(html)
})

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`)
})
