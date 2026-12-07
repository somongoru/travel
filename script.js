const carousel = document.getElementById("carousel");
const search = document.getElementById("search");
const sibori = document.getElementById("sibori");
const pickup = document.getElementById("pickup");
const MAP = document.getElementById("MAP");

const map = L.map('map').setView([33.1, 129.8], 9);

L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '© OpenStreetMap'
}).addTo(map);

const spots = [
    {
        name: "ハウステンボス",
        lat: 33.0876,
        lng: 129.789
    },
    {
        name: "稲佐山",
        lat: 32.753,
        lng: 129.85
    },
    {
        name: "グラバー園",
        lat: 32.734,
        lng: 129.87
    },
    {
        name: "九十九島",
        lat: 33.16,
        lng: 129.68
    }
];

spots.forEach(spot => {
    L.marker([spot.lat, spot.lng])
        .addTo(map)
        .bindPopup(
            '<b>${spot.name}</b><br>おすすめ観光スポット！'
        );
});
