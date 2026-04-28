const express = require('express');
const cors = require('cors');

const app = express();
app.use(cors());

// Matematiksel Sabitler ve Burç Fonksiyonu
const signs = ["Koç", "Boğa", "İkizler", "Yengeç", "Aslan", "Başak", "Terazi", "Akrep", "Yay", "Oğlak", "Kova", "Balık"];
const getZodiac = (lon) => {
    let l = lon % 360;
    if (l < 0) l += 360;
    return { burç: signs[Math.floor(l / 30)], derece: Math.floor(l % 30) };
};

// Basitleştirilmiş NASA Gök Mekaniği Algoritması (J2000)
function calculatePlanet(body, day, month, year, hour) {
    const d = (367 * year) - Math.floor(7 * (year + Math.floor((month + 9) / 12)) / 4) + Math.floor(275 * month / 9) + day - 730530 + (hour / 24);
    
    let w, a, e, M, L;
    if (body === 'Sun') {
        w = 282.9404 + 4.70935E-5 * d;
        a = 1.000000;
        e = 0.016709 - 1.151E-9 * d;
        M = (356.0470 + 0.9856002585 * d) % 360;
        L = (w + M) % 360;
        return L + (1.915 * Math.sin(M * Math.PI / 180)) + (0.020 * Math.sin(2 * M * Math.PI / 180));
    }
    // Ay için basitleştirilmiş hızlı yörünge
    if (body === 'Moon') {
        let Lm = (218.316 + 13.176396 * d) % 360;
        let Mm = (134.963 + 13.064993 * d) % 360;
        return Lm + 6.289 * Math.sin(Mm * Math.PI / 180);
    }
    return 0; 
}

app.get('/api/hesapla', (req, res) => {
    try {
        const { gun, ay, yil, saat } = req.query;
        if (!gun || !ay || !yil) return res.json({ status: "error", message: "Eksik veri!" });

        const d = parseInt(gun), m = parseInt(ay), y = parseInt(yil), h = (parseInt(saat) || 12) - 3;

        const results = {
            "Güneş": getZodiac(calculatePlanet('Sun', d, m, y, h)),
            "Ay": getZodiac(calculatePlanet('Moon', d, m, y, h))
        };

        res.json({ status: "success", results });
    } catch (err) {
        res.json({ status: "error", message: err.message });
    }
});

app.listen(3000, () => console.log("HILUXA Yerli Motor Aktif! 🚀"));