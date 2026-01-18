const express = require('express')
const dotenv = require('dotenv')
const mongoose = require('mongoose')
const connectDB = require('./db')

dotenv.config()

const app = express()

// Middleware to parse JSON - MUST be before routes
app.use(express.json())
app.use(express.urlencoded({ extended: false }))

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

// POST - Create new user
app.post('/api/users', async (req, res) => {
  try {
    const { id, first_name, last_name, email, gender, job_title } = req.body

    // Validate required fields
    if (!first_name || !email) {
      return res
        .status(400)
        .json({ message: 'First name and email are required' })
    }

    const newUser = new User({
      id,
      first_name,
      last_name,
      email,
      gender,
      job_title,
    })

    await newUser.save()
    res
      .status(201)
      .json({ message: 'User created successfully', user: newUser })
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
})

// Chaining GET, PATCH, DELETE for /api/users/:id
app
  .route('/api/users/:id')
  .get(async (req, res) => {
    try {
      const id = Number(req.params.id)
      const user = await User.findOne({ id: id })

      if (!user) {
        return res.status(404).json({ message: 'User not found' })
      }

      return res.json(user)
    } catch (error) {
      res.status(500).json({ message: error.message })
    }
  })
  .patch(async (req, res) => {
    try {
      const id = Number(req.params.id)
      const updates = req.body

      const updatedUser = await User.findOneAndUpdate({ id: id }, updates, {
        new: true,
        runValidators: true,
      })

      if (!updatedUser) {
        return res.status(404).json({ message: 'User not found' })
      }

      res
        .status(200)
        .json({ message: 'User updated successfully', user: updatedUser })
    } catch (error) {
      res.status(500).json({ message: error.message })
    }
  })
  .delete(async (req, res) => {
    try {
      const id = Number(req.params.id)

      const deletedUser = await User.findOneAndDelete({ id: id })

      if (!deletedUser) {
        return res.status(404).json({ message: 'User not found' })
      }

      res
        .status(200)
        .json({ message: 'User deleted successfully', user: deletedUser })
    } catch (error) {
      res.status(500).json({ message: error.message })
    }
  })

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`)
})
