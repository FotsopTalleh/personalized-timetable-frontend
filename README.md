# Personalized Timetable Generator - Frontend

Static frontend for the Personalized Timetable Generator, hosted on Netlify.

## Features

- PDF file upload interface
- Timetable display in a 7x7 grid
- PDF download functionality
- Responsive design
- Error handling and loading states

## Deployment on Netlify

1. Fork this repository
2. Go to [Netlify](https://netlify.com) and create a new site from Git
3. Connect your GitHub repository
4. Set build settings:
   - Build Command: (none needed for static site)
   - Publish Directory: `.` (root directory)
5. Update the `BACKEND_URL` in `script.js` with your Render backend URL

## Configuration

Update the `BACKEND_URL` constant in `script.js` with your actual Render backend URL:

```javascript
const BACKEND_URL = 'https://your-render-backend-url.onrender.com';