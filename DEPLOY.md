# Deploying TripSync to GitHub Pages

Since your local project doesn't have a GitHub repository linked yet, follow these steps to deploy:

## 1. Create a Repository on GitHub
1.  Go to [github.com/new](https://github.com/new).
2.  Name the repository **TripSync** (important for the configuration I set up).
3.  Do **not** initialize with README/license (keep it empty).
4.  Click **Create repository**.

## 2. Link Local Project
Run these commands in your terminal:
```bash
git remote add origin https://github.com/<YOUR-USERNAME>/TripSync.git
git branch -M main
git push -u origin main
```
*(Replace `<YOUR-USERNAME>` with your actual GitHub username)*

## 3. Deploy
Run the deployment script:
```bash
npm run deploy
```

## 4. Enable GitHub Pages
1.  Go to your repository **Settings** > **Pages** on GitHub.
2.  Under **Source**, verify it is set to **Deploy from a branch**.
3.  Select branch: **gh-pages** / **root**.
4.  Save.

Your app will be live at: `https://<YOUR-USERNAME>.github.io/TripSync/`
