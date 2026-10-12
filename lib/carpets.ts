export type Carpet = {
  id: string; name: string; region: string; period: string; material: string;
  dimensions: string; price: number; image: string; category: string;
  story: string; source?: string; custom?: boolean;
};

export const carpets: Carpet[] = [
  {
    id: "serapi", name: "The Heriz Medallion", region: "Heriz", period: "c. 1875", material: "Hand-knotted wool", dimensions: "302 × 391 cm", price: 4850, category: "Village",
    image: "/carpets/heriz.jpg",
    story: "In the villages beneath the mountains of northwestern Persia, a different kind of garden took shape. Angular vines, generous leaves, and a great central medallion translated the natural world into the language of the loom. This Serapi carpet, photographed here from circa 1875, celebrates the bold geometry and quiet balance that make the Heriz tradition so enduring.",
    source: "https://commons.wikimedia.org/wiki/File:Antique_Serapi_carpet,_Heriz_region,_Northwest_Persia,_9ft_11in_x_12ft_10in,_circa_1875,.jpg",
  },
  {
    id: "silk", name: "The Silk Garden", region: "Central Persia", period: "16th century", material: "Hand-knotted silk", dimensions: "Sample exhibition piece", price: 7200, category: "Silk",
    image: "/carpets/silk.jpg",
    story: "A garden that never fades. The Rothschild Small Silk Medallion Carpet brings the refined imagination of Safavid Persia to life: a luminous field, intricate floral rhythms, and a medallion that draws the eye inward. Its delicate composition reminds us that a carpet can be both an everyday object and a world of its own. This historical photograph is presented as inspiration for our silk collection.",
    source: "https://commons.wikimedia.org/wiki/File:Unknown,_Iran,_mid-16th_Century_-_The_Rothschild_Small_Silk_Medallion_Carpet_-_Google_Art_Project.jpg",
  },
  {
    id: "ardabil", name: "The Ardabil Poetry", region: "Ardabil", period: "1539–1540", material: "Wool & silk", dimensions: "Sample exhibition piece", price: 6400, category: "Classical",
    image: "/carpets/ardabil.jpg",
    story: "Look closely and a universe unfolds. A sun-like medallion floats among countless blossoms, framed by a border of extraordinary precision. The celebrated Ardabil Carpet, now held by the Victoria and Albert Museum, carries a poetic inscription and the date 1539–1540. We display its photograph to honor the generations of makers who turned patience into lasting beauty.",
    source: "https://commons.wikimedia.org/wiki/File:Ardabil_Carpet.jpg",
  },
  {
    id: "sanguszko", name: "The Kerman Reverie", region: "Kerman", period: "16th–17th century", material: "Wool & silk", dimensions: "Sample exhibition piece", price: 5650, category: "Classical",
    image: "/carpets/kerman.jpg",
    story: "There is movement in every thread. The Sanguszko carpet tradition is known for expressive drawing, lush ornament, and compositions that seem to flow beyond their borders. This historical Kerman carpet invites slow looking: one flower leads to another, one detail becomes a story. A tribute to the inventive spirit of Persian weaving, shown here through a museum photograph.",
    source: "https://commons.wikimedia.org/wiki/File:Sanguszko_carpet_01.jpg",
  },
];
export const money = (price: number) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(price);
