const book = document.querySelector("#book");
const totalPages = 5; 
let currentState = 1; // Cho Desktop
let currentMobilePage = 0; // Cho Mobile (0,1,2,3,4)
const papers = [];

const isMobile = () => window.innerWidth <= 768;

async function initBook() {
    book.innerHTML = "";
    for (let i = 0; i < totalPages; i += 2) {
        const paperDiv = document.createElement('div');
        paperDiv.classList.add('paper');
        paperDiv.style.zIndex = Math.ceil((totalPages - i) / 2);

        const fContent = await fetch(`pages/page${i}.html`).then(res => res.text());
        const bContent = (i + 1 < totalPages) 
            ? await fetch(`pages/page${i+1}.html`).then(res => res.text()) 
            : "<div class='page-content'></div>";

        paperDiv.innerHTML = `
            <div class="front" data-page="${i}" onclick="!isMobile() && goNext()">
                ${fContent}
                ${i > 0 ? `<div class="page-footer">${i}</div>` : ''}
            </div>
            <div class="back" data-page="${i+1}" onclick="!isMobile() && goPrev()">
                ${bContent}
                ${(i + 1) < totalPages ? `<div class="page-footer">${i + 1}</div>` : ''}
            </div>
        `;
        book.appendChild(paperDiv);
        papers.push(paperDiv);
    }
    if(isMobile()) updateMobileView();
}

// --- LOGIC DESKTOP ---
function goNext() {
    if (currentState <= papers.length) {
        if (currentState === 1) book.style.transform = "translateX(50%)";
        const paper = papers[currentState - 1];
        paper.classList.add("flipped");
        paper.style.zIndex = currentState;
        if (currentState === papers.length) book.style.transform = "translateX(100%)";
        currentState++;
    }
}

function goPrev() {
    if (currentState > 1) {
        if (currentState === 2) book.style.transform = "translateX(0%)";
        if (currentState === papers.length + 1) book.style.transform = "translateX(50%)";
        const paper = papers[currentState - 2];
        paper.classList.remove("flipped");
        paper.style.zIndex = papers.length - (currentState - 2);
        currentState--;
    }
}

// --- LOGIC MOBILE (Vuốt từng trang) ---
function updateMobileView() {
    const paperIndex = Math.floor(currentMobilePage / 2);
    papers.forEach((p, idx) => {
        p.classList.remove('active-mobile', 'show-back');
        if (idx === paperIndex) {
            p.classList.add('active-mobile');
            // currentMobilePage lẻ = hiển thị mặt sau (back)
            if (currentMobilePage % 2 !== 0) {
                p.classList.add('show-back');
            }
        }
    });
    console.log('Mobile page:', currentMobilePage, 'Paper index:', paperIndex);
}

let touchStartX = 0;
document.addEventListener('touchstart', e => {
    if (isMobile()) touchStartX = e.changedTouches[0].screenX;
}, { passive: true });

document.addEventListener('touchend', e => {
    if (!isMobile()) return;
    const touchEndX = e.changedTouches[0].screenX;
    const diff = touchStartX - touchEndX;

    if (Math.abs(diff) > 50) {
        if (diff > 50 && currentMobilePage < totalPages - 1) { // Vuốt trái -> Tiến
            currentMobilePage++;
            updateMobileView();
        } else if (diff < -50 && currentMobilePage > 0) { // Vuốt phải -> Lùi
            currentMobilePage--;
            updateMobileView();
        }
    }
}, { passive: true });

// Click mở trang bìa trên mobile
book.addEventListener('click', (e) => {
    if (isMobile() && currentMobilePage === 0) {
        currentMobilePage = 1;
        updateMobileView();
    }
});

initBook();