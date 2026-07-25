document.addEventListener('DOMContentLoaded', () => {

    // -------------------------------------------------------
    // STATE
    // -------------------------------------------------------
    const state = {
        walletBalance: 4580.00,
        products: {
            "Razer Blade Laptop": {
                name: "Razer Blade Gaming Laptop",
                category: "High-End Electronics",
                image: "https://images.unsplash.com/photo-1603302576837-37561b2e2302?w=800",
                description: "Ultra-thin 15.6\" gaming laptop with Intel Core i9, NVIDIA RTX 4080, 32GB RAM, and 1TB SSD. Features QHD 240Hz display for absolute gaming dominance.",
                currentBid: 850.00,
                bidIncrement: 50.00,
                timerSeconds: 8100,
                totalBids: 14,
                activeBidders: 6,
                leaderboard: [
                    { rank: 1, user: "BidMaster99", amount: 850 },
                    { rank: 2, user: "TechGuru",    amount: 800 },
                    { rank: 3, user: "User_4920",   amount: 750 }
                ]
            },
            "iPhone 15 Pro Max": {
                name: "iPhone 15 Pro Max",
                category: "Mobile Devices",
                image: "https://images.unsplash.com/photo-1510557880182-3d4d3cba35a5?w=800",
                description: "Titanium design, breakthrough A17 Pro chip, customizable Action button, and the most powerful iPhone camera system ever with 5x optical zoom.",
                currentBid: 620.00,
                bidIncrement: 20.00,
                timerSeconds: 4200,
                totalBids: 8,
                activeBidders: 4,
                leaderboard: [
                    { rank: 1, user: "AppleFanatic", amount: 620 },
                    { rank: 2, user: "User_1102",    amount: 600 },
                    { rank: 3, user: "User_5829",    amount: 580 }
                ]
            },
            "Rolex Submariner": {
                name: "Rolex Submariner Date",
                category: "Luxury Watches",
                image: "https://images.unsplash.com/photo-1547996160-81dfa63595aa?w=800",
                description: "Iconic 41mm stainless steel timepiece designed for sophistication. Features a black dial, unidirectional rotatable bezel, and oyster bracelet. Waterproof up to 300 meters, driven by the mechanical calibre 3235.",
                currentBid: 1550.00,
                bidIncrement: 50.00,
                timerSeconds: 228761,
                totalBids: 23,
                activeBidders: 12,
                leaderboard: [
                    { rank: 1, user: "Highest Bidder", amount: 1550 },
                    { rank: 2, user: "User_8429",       amount: 1450 },
                    { rank: 3, user: "User_1102",       amount: 1350 }
                ]
            },
            "Ducati Panigale V4": {
                name: "Ducati Panigale V4",
                category: "Superbikes",
                image: "https://images.unsplash.com/photo-1558981806-ec527fa84c39?w=800",
                description: "High-performance track bike producing 210 horsepower, equipped with Ohlins electronic suspension, Brembo Stylema brakes, and cutting-edge racing electronics.",
                currentBid: 4500.00,
                bidIncrement: 250.00,
                timerSeconds: 19800,
                totalBids: 41,
                activeBidders: 19,
                leaderboard: [
                    { rank: 1, user: "RiderPro",    amount: 4500 },
                    { rank: 2, user: "DucatiClub",  amount: 4250 },
                    { rank: 3, user: "SpeedDemon",  amount: 4000 }
                ]
            }
        },
        // Pick the product from URL param, default to Rolex
        activeProductKey: "Rolex Submariner"
    };

    // -------------------------------------------------------
    // HELPERS
    // -------------------------------------------------------
    function formatCurrency(val) {
        return val.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    }

    // -------------------------------------------------------
    // DOM REFERENCES  (all exist in index.html)
    // -------------------------------------------------------
    const headerWallet      = document.getElementById('header-wallet');
    const biddingWallet     = document.getElementById('bidding-wallet');
    const bidInput          = document.getElementById('bid-amount');
    const currentHighest    = document.getElementById('current-highest');
    const minNextDisplay    = document.getElementById('min-next');
    const placeBidBtn       = document.getElementById('place-bid-btn');
    const banner            = document.getElementById('notification-banner');
    const countdownDisplay  = document.getElementById('timer');
    const productImage      = document.querySelector('.product-gallery img');
    const categoryEl        = document.querySelector('.category');
    const productNameEl     = document.querySelector('.product-info h1');
    const descriptionEl     = document.querySelector('.description');
    const bidCountText      = document.querySelector('.status-card .stats-row div:first-child');
    const bidderCountText   = document.querySelector('.status-card .stats-row div:last-child');
    const leaderboardList   = document.getElementById('leaderboard');

    let timerInterval = null;

    // -------------------------------------------------------
    // READ URL PARAM  ?product=Razer+Blade+Laptop
    // -------------------------------------------------------
    const params = new URLSearchParams(window.location.search);
    const paramProduct = params.get('product');
    if (paramProduct && state.products[paramProduct]) {
        state.activeProductKey = paramProduct;
    }

    // -------------------------------------------------------
    // RENDER FUNCTIONS
    // -------------------------------------------------------
    function loadProduct(key) {
        const p = state.products[key];

        productImage.src        = p.image;
        productImage.alt        = p.name;
        categoryEl.textContent  = p.category;
        productNameEl.textContent = p.name;
        descriptionEl.textContent = p.description;

        syncBidUI();
        renderLeaderboard();
        startTimer(p.timerSeconds);
    }

    function syncBidUI() {
        const p       = state.products[state.activeProductKey];
        const nextMin = p.currentBid + p.bidIncrement;

        currentHighest.textContent    = `$${formatCurrency(p.currentBid)}`;
        minNextDisplay.textContent    = `$${formatCurrency(nextMin)}`;
        bidInput.min                  = nextMin;
        bidInput.value                = nextMin;
        bidInput.step                 = p.bidIncrement;

        bidCountText.innerHTML        = `<strong>${p.totalBids}</strong> Bids`;
        bidderCountText.innerHTML     = `<strong>${p.activeBidders}</strong> Active Bidders`;
    }

    function syncWallet() {
        const formatted = formatCurrency(state.walletBalance);
        headerWallet.textContent  = formatted;
        biddingWallet.textContent = `$${formatted}`;
    }

    function renderLeaderboard() {
        const p = state.products[state.activeProductKey];
        leaderboardList.innerHTML = '';
        p.leaderboard.forEach(item => {
            const isFirst = item.rank === 1;
            leaderboardList.innerHTML += `
                <li class="${isFirst ? 'rank-1' : ''}">
                    <span class="rank">${item.rank}</span>
                    <span class="user">${item.user}</span>
                    <span class="amount">$${formatCurrency(item.amount)}</span>
                </li>`;
        });
    }

    function showBanner(msg) {
        banner.innerHTML = `<span class="icon">&#10003;</span> ${msg}`;
        banner.style.display = 'flex';
        setTimeout(() => { banner.style.display = 'none'; }, 4000);
    }

    // -------------------------------------------------------
    // COUNTDOWN TIMER
    // -------------------------------------------------------
    function startTimer(seconds) {
        if (timerInterval) clearInterval(timerInterval);
        let timeLeft = seconds;

        function tick() {
            if (timeLeft <= 0) {
                countdownDisplay.textContent = 'Auction Ended';
                countdownDisplay.style.color = 'var(--error)';
                clearInterval(timerInterval);
                return;
            }
            const d  = Math.floor(timeLeft / 86400);
            const h  = Math.floor((timeLeft % 86400) / 3600);
            const m  = Math.floor((timeLeft % 3600) / 60);
            const s  = timeLeft % 60;

            let str = '';
            if (d > 0) str += `${String(d).padStart(2,'0')}d : `;
            str += `${String(h).padStart(2,'0')}h : ${String(m).padStart(2,'0')}m : ${String(s).padStart(2,'0')}s`;

            countdownDisplay.textContent = str;
            countdownDisplay.style.color = '';
            timeLeft--;
        }

        tick();
        timerInterval = setInterval(tick, 1000);
    }

    // -------------------------------------------------------
    // BID SUBMISSION
    // -------------------------------------------------------
    placeBidBtn.addEventListener('click', () => {
        const userBid   = parseFloat(bidInput.value);
        const p         = state.products[state.activeProductKey];
        const minBid    = p.currentBid + p.bidIncrement;

        if (isNaN(userBid) || userBid < minBid) {
            alert(`Minimum bid is $${formatCurrency(minBid)}`);
            return;
        }
        if (userBid > state.walletBalance) {
            alert(`Insufficient balance. Wallet: $${formatCurrency(state.walletBalance)}`);
            return;
        }

        // Update state
        state.walletBalance -= userBid;
        p.currentBid      = userBid;
        p.totalBids       += 1;
        p.activeBidders   += 1;
        p.leaderboard     = [
            { rank: 1, user: 'Alex Johnson (You)', amount: userBid },
            { rank: 2, user: p.leaderboard[0] ? p.leaderboard[0].user : 'Prev Bidder', amount: p.leaderboard[0] ? p.leaderboard[0].amount : minBid - p.bidIncrement },
            { rank: 3, user: p.leaderboard[1] ? p.leaderboard[1].user : 'User_8429',   amount: p.leaderboard[1] ? p.leaderboard[1].amount : minBid - p.bidIncrement * 2 }
        ];

        // Persist to sessionStorage so profile page can read it
        const history = JSON.parse(sessionStorage.getItem('bidHistory') || '[]');
        history.unshift({
            name:   p.name,
            bid:    userBid,
            result: 'Won',
            margin: userBid,
            date:   new Date().toLocaleDateString('en-GB', { day:'2-digit', month:'short', year:'numeric' })
        });
        sessionStorage.setItem('bidHistory', JSON.stringify(history));
        sessionStorage.setItem('walletBalance', state.walletBalance);

        // Refresh UI
        syncBidUI();
        syncWallet();
        renderLeaderboard();
        showBanner(`Bid of $${formatCurrency(userBid)} for ${p.name} placed successfully!`);
    });

    // -------------------------------------------------------
    // INIT
    // -------------------------------------------------------
    loadProduct(state.activeProductKey);
    syncWallet();
});
