function animateDraw(targetPlayerName) {
    const cardVisual = document.createElement('div');
    cardVisual.className = 'card back flying-card';
    document.body.appendChild(cardVisual);
    
    const deckRect = document.querySelector('.deck-stack-container').getBoundingClientRect();
    let targetEl = document.getElementById(`zone-${targetPlayerName.replace(/\s+/g, '-')}`);
    
    // If it's the local player drawing
    if (targetPlayerName === currentPlayerName) {
        targetEl = document.getElementById('hand-cards-list');
    }
    
    const targetRect = targetEl ? targetEl.getBoundingClientRect() : deckRect;

    cardVisual.style.left = `${deckRect.left + 15}px`;
    cardVisual.style.top = `${deckRect.top + 15}px`;

    requestAnimationFrame(() => {
        cardVisual.style.transform = `translate(${targetRect.left - deckRect.left}px, ${targetRect.top - deckRect.top}px) scale(0.6) rotate(15deg)`;
        cardVisual.style.opacity = '0';
    });

    setTimeout(() => {
        if (document.body.contains(cardVisual)) document.body.removeChild(cardVisual);
    }, 600);
}

// Inside handleIncomingData(data, senderConn):
if (data.type === 'RECEIVE_CARD') {
    if (!data.target || data.target === currentPlayerName) {
        animateDraw(currentPlayerName);
        localHand.push(data.card);
        renderLocalHand();
    }
}
if (data.type === 'DRAW_REQUEST' && isHost) {
    if (players[turnIndex]?.name !== data.name || data.turnSerial !== turnSerial || hostDrawSerial === turnSerial) return;
    hostDrawSerial = turnSerial; 
    broadcast({type: 'TRIGGER_ANIM', targetName: data.name}); // Sync animation to others
    drawCardForHostPlayer(data.name, 1); syncState();
}
if (data.type === 'TRIGGER_ANIM') {
    animateDraw(data.targetName);
}
