# Birhan Books

An online store for PDF books, mostly in Amharic. Buyers don't make an account:
they pay with Telebirr or CBE, enter the transaction reference, and get a
download link once the payment is checked with VeriPay.

- **Store:** home page with search, categories, featured books, sales, new
  arrivals, how-to-buy and FAQ; a catalog with filters; a large page for every
  book with its poster, price, sample, author, related books and share buttons.
- **Share cards:** each book link shows a picture card (cover, title, price,
  sale badge) on Telegram, Facebook, WhatsApp and X.
- **Sales:** a percent discount per book with optional start and end dates, and a
  store-wide sale for all books or chosen categories. The bigger discount wins,
  and the payment check uses the sale price.
- **Admin (`/admin`):** password login; add and edit books, upload the PDF and
  cover (stored privately in MongoDB), run a store-wide sale, see orders.
- **Downloads:** each payment gives a private link that works 5 times within
  48 hours (both settable). The same reference can't be used twice.

Built with Next.js 16, React 19, Tailwind CSS 4 and MongoDB Atlas.

## Two builds

| Build | Command | What it is |
|---|---|---|
| Full store | `npm run build` then `npm start` | The real store on your VPS: database, admin, payments, downloads. |
| Preview | `npm run build:pages` | A static copy with sample books for GitHub Pages. Buying and admin are turned off. |

Files ending in `.server.ts(x)` exist only in the full store, and `.static.tsx`
only in the preview (see `next.config.ts`).

Without `MONGODB_URI`, the full store also shows the sample books and the admin
page runs in demo mode, which is handy for trying things locally.

## Run it locally

```bash
npm install
cp .env.example .env      # fill in what you have; all of it is optional locally
npm run dev               # http://localhost:3000
```

## Settings (`.env`)

Every setting is listed in `.env.example`. The important ones:

| Name | What it's for |
|---|---|
| `MONGODB_URI` | Atlas connection string (Atlas → Connect → Drivers). |
| `ADMIN_PASSWORD` | Password for `/admin`. |
| `SESSION_SECRET` | Long random text that signs the admin login (`openssl rand -hex 32`). |
| `SITE_URL` | The store's public address, used in share links and cards. |
| `VERIPAY_URL` | Your VeriPay address, `https://veripay-1.app.aletcloud.com`. |
| `VERIPAY_API_KEY` | Your VeriPay API key. |
| `STORE_TELEBIRR_NUMBER`, `STORE_TELEBIRR_NAME` | The Telebirr account buyers pay, with the name as printed on receipts. Telebirr shows only when both are set. |
| `STORE_CBE_ACCOUNT`, `STORE_CBE_NAME` | The CBE account buyers pay, with the name as printed on receipts. CBE shows only when both are set. |

Never commit `.env`. It is in `.gitignore`.

## Payments with VeriPay

1. The book page shows the store's Telebirr number or CBE account and the price.
2. The buyer pays, then pastes the bank SMS (only the reference is taken from
   it) or types it: the Telebirr transaction number, or for CBE the FT reference
   or the receipt link.
3. The server sends it to `POST {VERIPAY_URL}/verify` with your key in the
   `x-veripay-key` header. For a CBE FT reference it sends the last 8 digits of
   the store's CBE account as `suffix`.
4. The payment is accepted only if the account and the name on the receipt both
   match the store's, the amount is at least the book's current price, it is no
   older than `PAYMENT_MAX_AGE_HOURS`, and the receipt's own number hasn't been
   used before.

Edit the Telebirr and CBE accounts in `/admin` under **Payments**. Saving asks for
the admin password again. Once saved there, the `STORE_*` lines in `.env` are
ignored. Buyers see payment details only when the VeriPay key is set and the
book has a PDF.

To turn it on, put your VeriPay key in `VERIPAY_API_KEY` in the VPS `.env` and
restart (`pm2 reload book-store --update-env`).

## Help chat and Telegram alerts

Visitors can send a message from the round help button or from the payment box.
Reply in `/admin` under **Chats**; the reply shows in the same browser the
message came from.

To get new messages, sales and a Monday 9:00 report in Telegram, create a bot
with [@BotFather](https://t.me/BotFather), then on the server run:

```bash
cd ~/book-store && node scripts/telegram-setup.mjs
```

## MongoDB Atlas

1. Create a free cluster and a database user.
2. In **Network Access**, add your VPS's IP address.
3. Copy the connection string into `MONGODB_URI`. The app creates its
   collections and indexes by itself.

## Deploying to your VPS

Every push to `main` runs `.github/workflows/deploy.yml`, which logs in to the
VPS over SSH, pulls the code, builds it and restarts it with pm2.

### One-time VPS setup (Ubuntu)

```bash
# Node 22, pm2, nginx, certbot
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
sudo apt-get install -y nodejs git nginx certbot python3-certbot-nginx
sudo npm install -g pm2
pm2 startup            # run the command it prints, so the store starts after a reboot

# The code and its settings
git clone https://github.com/Gadisaka/book-store.git ~/book-store
cd ~/book-store
cp .env.example .env
nano .env              # fill in MONGODB_URI, ADMIN_PASSWORD, SESSION_SECRET, SITE_URL, VeriPay, accounts

# First start
npm ci && npm run build
pm2 start ecosystem.config.cjs && pm2 save

# nginx and HTTPS (edit server_name in the file first)
sudo cp deploy/nginx.conf /etc/nginx/sites-available/book-store
sudo ln -s /etc/nginx/sites-available/book-store /etc/nginx/sites-enabled/
sudo nginx -t && sudo systemctl reload nginx
sudo certbot --nginx -d books.yourdomain.com
```

Point your domain's A record at the VPS before running certbot.

### An SSH key for GitHub Actions

On the VPS, as the user that runs the store:

```bash
ssh-keygen -t ed25519 -f ~/.ssh/github_deploy -N ""
cat ~/.ssh/github_deploy.pub >> ~/.ssh/authorized_keys
cat ~/.ssh/github_deploy     # copy this private key into the VPS_SSH_KEY secret
```

### GitHub secrets

In the repository, open **Settings → Secrets and variables → Actions → New
repository secret** and add:

| Secret | Value |
|---|---|
| `VPS_HOST` | The VPS IP address or domain. |
| `VPS_USER` | The SSH user, for example `root` or `deploy`. |
| `VPS_SSH_KEY` | The private key from the step above. |
| `VPS_PORT` | Optional. SSH port if it isn't 22. |
| `APP_DIR` | Optional. Folder on the VPS if it isn't `~/book-store`. |

Until `VPS_HOST` is set, the deploy workflow skips itself. To deploy by hand,
open **Actions → Deploy to VPS → Run workflow**.

## GitHub Pages preview

`.github/workflows/pages.yml` builds the preview on every push and puts it on
the `gh-pages` branch. In **Settings → Pages**, choose **Deploy from a branch**,
branch `gh-pages`, folder `/ (root)`. It appears at
`https://gadisaka.github.io/book-store/`.
