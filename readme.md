# Prajwal Chandru — Personal Profile Website

A responsive, single-page personal portfolio built with plain **HTML, CSS, and JavaScript** (zero frameworks, zero build step) featuring a Google Gemini-inspired dark glassmorphism theme and Bento grid layout.

## Project Structure

```text
Profile web/
├── index.html          # Semantic HTML page structure & SEO metadata
├── style.css           # Mobile-first dark glassmorphism & Bento grid styles
├── script.js           # Particle canvas, typing effect, scroll reveal & fallback logic
├── resume.pdf          # Downloadable resume
├── assets/
│   ├── photo.jpg       # Profile portrait (falls back to "PC" gradient badge if missing)
│   └── certificates/   # Certificate PDFs & page-1 WebP previews (lowercase, no spaces)
│       ├── networking-basics.pdf
│       ├── networking-basics.webp
│       ├── intro-to-modern-ai.pdf
│       ├── intro-to-modern-ai.webp
│       ├── sapthahacks-26.pdf
│       └── sapthahacks-26.webp
└── README.md           # Project overview & deployment instructions
```

## Local Preview

Open `index.html` directly in any browser, or serve the folder locally:

```bash
npx serve .
```

## Adding More Certificates

1. Save your certificate PDF and a page-1 preview image (`.webp` or `.png`, ~1600px wide) inside `assets/certificates/` using **lowercase, space-free filenames** (for example, `aws-cloud.pdf` and `aws-cloud.webp`).
2. Open `script.js` and add a new object to the `CERTIFICATES` array:

```js
{
  title: "Certificate Title",
  issuer: "Issuing Organization",
  date: "Month Year",
  image: "assets/certificates/your-file-name.webp",
  pdf: "assets/certificates/your-file-name.pdf",
}
```

- Clicking the thumbnail or **View** opens the certificate image inside the in-page lightbox modal (with prev/next navigation, click-to-zoom, focus trapping, and a **Download** button for the PDF).
- Clicking **Download** downloads the original PDF directly.
- If `image` is missing or fails to load, the card shows a **Coming soon** placeholder instead of a broken image.

## Deploy to Netlify

Because this site uses plain static files with no build step, you can deploy it on Netlify in under a minute.

### Option 1: Drag-and-Drop (Fastest)
1. Go to [app.netlify.com](https://app.netlify.com) and sign in.
2. Open the **Sites** tab (or click **Add new site** -> **Deploy manually**).
3. Drag and drop this entire project folder (`Profile web`) into the upload zone.
4. Netlify will publish your site immediately and give you a live `https://<site-name>.netlify.app` URL.

### Option 2: Deploy via GitHub (Automatic Updates)
1. Push this project folder to a GitHub repository.
2. In Netlify, click **Add new site** -> **Import an existing project** and select **GitHub**.
3. Choose your repository and configure the build settings:
   - **Build command:** *(leave blank)*
   - **Publish directory:** `.` (or leave as default root)
4. Click **Deploy site**. Any future push to your main branch will automatically redeploy the site.

*(You can also deploy to **Vercel** by importing the repository or running `vercel` in this folder with no framework preset and no build command.)*
