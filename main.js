class GhostGame {
    constructor() {
        this.balance = 2000000; // 20 lakhs
        this.currentBet = 0;
        this.betSide = null;
        this.betAmount = 100;
        this.multiplier = 1;
        this.winHistory = [];
        this.gameActive = false;
        this.deck = [];
        this.jokerCard = null;
        this.andharCards = [];
        this.baharCards = [];
        this.dealInterval = null;
        
        this.initializeElements();
        this.attachEventListeners();
        this.updateDisplay();
    }
    
    initializeElements() {
        this.firstScreen = document.getElementById('firstScreen');
        this.secondScreen = document.getElementById('secondScreen');
        this.startButton = document.getElementById('startButton');
        this.balanceElement = document.getElementById('balance');
        this.currentBetElement = document.getElementById('currentBet');
        this.winHistoryElement = document.getElementById('winHistory');
        this.jokerCardElement = document.getElementById('jokerCard');
        this.andharCardsElement = document.getElementById('andharCards');
        this.baharCardsElement = document.getElementById('baharCards');
        this.dealButton = document.getElementById('dealButton');
        this.resetButton = document.getElementById('resetButton');
        this.gameOverPopup = document.getElementById('gameOverPopup');
        this.playAgainButton = document.getElementById('playAgainButton');
        
        // Betting elements
        this.betButtons = document.querySelectorAll('.betButton');
        this.amountButtons = document.querySelectorAll('.amountButton');
        this.multiplierButtons = document.querySelectorAll('.multiplierButton');
        
        // Mobile elements
        this.mobileDealButton = document.getElementById('mobileDealButton');
    }
    
    attachEventListeners() {
        this.startButton.addEventListener('click', () => this.startGame());
        this.dealButton.addEventListener('click', () => this.startDealing());
        this.resetButton.addEventListener('click', () => this.resetGame());
        this.playAgainButton.addEventListener('click', () => this.resetGame());
        
        if (this.mobileDealButton) {
            this.mobileDealButton.addEventListener('click', () => this.startDealing());
        }
        
        // Bet side selection
        this.betButtons.forEach(button => {
            button.addEventListener('click', (e) => {
                this.selectBetSide(e.target.dataset.side);
            });
        });
        
        // Amount selection
        this.amountButtons.forEach(button => {
            button.addEventListener('click', (e) => {
                this.selectAmount(parseInt(e.target.dataset.amount));
            });
        });
        
        // Multiplier selection
        this.multiplierButtons.forEach(button => {
            button.addEventListener('click', (e) => {
                this.selectMultiplier(parseInt(e.target.dataset.multiplier));
            });
        });
    }
    
    startGame() {
        this.firstScreen.style.display = 'none';
        this.secondScreen.style.display = 'block';
    }
    
    resetGame() {
        this.balance = 2000000;
        this.currentBet = 0;
        this.betSide = null;
        this.winHistory = [];
        this.gameActive = false;
        
        // Reset UI
        this.clearCards();
        this.jokerCardElement.textContent = '';
        this.dealButton.disabled = false;
        
        // Reset button states
        this.betButtons.forEach(btn => btn.classList.remove('active'));
        this.amountButtons.forEach(btn => btn.classList.remove('active'));
        this.multiplierButtons.forEach(btn => btn.classList.remove('active'));
        
        // Select default values
        this.selectAmount(100);
        this.selectMultiplier(1);
        
        this.updateDisplay();
        this.gameOverPopup.style.display = 'none';
    }
    
    selectBetSide(side) {
        this.betSide = side;
        this.betButtons.forEach(btn => btn.classList.remove('active'));
        document.querySelector(`.betButton[data-side="${side}"]`).classList.add('active');
        this.updateCurrentBet();
    }
    
    selectAmount(amount) {
        this.betAmount = amount;
        this.amountButtons.forEach(btn => btn.classList.remove('active'));
        document.querySelector(`.amountButton[data-amount="${amount}"]`).classList.add('active');
        this.updateCurrentBet();
    }
    
    selectMultiplier(multiplier) {
        this.multiplier = multiplier;
        this.multiplierButtons.forEach(btn => btn.classList.remove('active'));
        document.querySelector(`.multiplierButton[data-multiplier="${multiplier}"]`).classList.add('active');
        this.updateCurrentBet();
    }
    
    updateCurrentBet() {
        this.currentBet = this.betAmount * this.multiplier;
        this.currentBetElement.textContent = `₹${this.currentBet.toLocaleString()}`;
    }
    
    updateDisplay() {
        this.balanceElement.textContent = `₹${this.balance.toLocaleString()}`;
        this.currentBetElement.textContent = `₹${this.currentBet.toLocaleString()}`;
        this.winHistoryElement.textContent = this.winHistory.join(' ');
    }
    
    createDeck() {
        const suits = ['♠', '♥', '♦', '♣'];
        const ranks = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
        this.deck = [];
        
        for (let suit of suits) {
            for (let rank of ranks) {
                this.deck.push({ suit, rank });
            }
        }
        
        // Shuffle the deck
        for (let i = this.deck.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [this.deck[i], this.deck[j]] = [this.deck[j], this.deck[i]];
        }
    }
    
    dealJokerCard() {
        this.jokerCard = this.deck.pop();
        this.jokerCardElement.innerHTML = `
            <div class="cardTop">
                <div>${this.jokerCard.rank}</div>
                <div>${this.jokerCard.suit}</div>
            </div>
            <div class="cardCenter">${this.jokerCard.suit}</div>
            <div class="cardBottom">
                <div>${this.jokerCard.rank}</div>
                <div>${this.jokerCard.suit}</div>
            </div>
        `;
        this.jokerCardElement.className = `card ${this.jokerCard.suit === '♥' || this.jokerCard.suit === '♦' ? 'red' : 'black'}`;
    }
    
    startDealing() {
        if (this.currentBet <= 0 || !this.betSide || this.currentBet > this.balance) {
            alert('Please place a valid bet!');
            return;
        }
        
        this.balance -= this.currentBet;
        this.updateDisplay();
        
        this.gameActive = true;
        this.dealButton.disabled = true;
        this.clearCards();
        
        this.createDeck();
        this.dealJokerCard();
        
        this.andharCards = [];
        this.baharCards = [];
        
        // Start dealing cards alternately
        this.dealCards();
    }
    
    dealCards() {
        let turn = 'andhar'; // Start with Andhar
        let winner = null;
        
        const dealNextCard = () => {
            if (!this.gameActive || this.deck.length === 0) {
                this.endGame();
                return;
            }
            
            const card = this.deck.pop();
            
            if (turn === 'andhar') {
                this.andharCards.push(card);
                this.displayCard('andhar', card, this.andharCards.length - 1);
                turn = 'bahar';
            } else {
                this.baharCards.push(card);
                this.displayCard('bahar', card, this.baharCards.length - 1);
                turn = 'andhar';
            }
            
            // Check for winner
            if (card.rank === this.jokerCard.rank) {
                winner = turn === 'andhar' ? 'bahar' : 'andhar';
                this.gameActive = false;
                
                setTimeout(() => {
                    this.endRound(winner);
                }, 1000);
                return;
            }
            
            // Continue dealing
            if (this.gameActive) {
                setTimeout(dealNextCard, 800);
            }
        };
        
        // Start the dealing process
        setTimeout(dealNextCard, 1000);
    }
    
    displayCard(side, card, index) {
        const container = side === 'andhar' ? this.andharCardsElement : this.baharCardsElement;
        const cardElement = document.createElement('div');
        
        cardElement.className = `card ${card.suit === '♥' || card.suit === '♦' ? 'red' : 'black'}`;
        cardElement.style.left = `${(index % 5) * 15}px`;
        cardElement.style.top = `${Math.floor(index / 5) * 20}px`;
        cardElement.style.zIndex = index;
        
        cardElement.innerHTML = `
            <div class="cardTop">
                <div>${card.rank}</div>
                <div>${card.suit}</div>
            </div>
            <div class="cardCenter">${card.suit}</div>
            <div class="cardBottom">
                <div>${card.rank}</div>
                <div>${card.suit}</div>
            </div>
        `;
        
        container.appendChild(cardElement);
    }
    
    clearCards() {
        this.andharCardsElement.innerHTML = '';
        this.baharCardsElement.innerHTML = '';
    }
    
    endRound(winner) {
        const isWin = winner === this.betSide;
        let winAmount = 0;
        
        if (isWin) {
            // Andhar/Bahar payout ratio is typically 0.9:1 for the winning side
            const payoutMultiplier = winner === 'andhar' ? 0.9 : 1.1;
            winAmount = Math.floor(this.currentBet * payoutMultiplier);
            this.balance += winAmount + this.currentBet;
        }
        
        // Add to win history
        this.winHistory.push(winner === 'andhar' ? 'A' : 'B');
        if (this.winHistory.length > 20) {
            this.winHistory.shift();
        }
        
        this.updateDisplay();
        this.dealButton.disabled = false;
        this.gameActive = false;
        
        // Reset bet side selection after each round
        this.betSide = null;
        this.betButtons.forEach(btn => btn.classList.remove('active'));
        
        // Check for game over
        if (this.balance <= 0) {
            setTimeout(() => {
                this.gameOverPopup.style.display = 'flex';
            }, 1000);
        }
    }
    
    endGame() {
        this.gameActive = false;
        this.dealButton.disabled = false;
        alert('Game ended due to insufficient cards');
    }
}

// Initialize the game when the page loads
document.addEventListener('DOMContentLoaded', () => {
    const game = new GhostGame();
});