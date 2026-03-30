export interface DefaultHairstyle {
  id: string;
  name: string;
  category: string;
  image_url: string | null;
  prompt: string;
}

export const DEFAULT_HAIRSTYLES: DefaultHairstyle[] = [
  { id: "hair-buzz-cut", name: "Buzz Cut", category: "Classic", image_url: "/style-images/hair/buzz-cut.png", prompt: "A very short, clean buzz cut hairstyle, uniform length all around, neat and military-inspired, close-cropped hair" },
  { id: "hair-crew-cut", name: "Crew Cut", category: "Classic", image_url: "/style-images/hair/crew-cut.png", prompt: "A classic crew cut hairstyle with slightly longer hair on top tapered short on the sides, neat and professional" },
  { id: "hair-pompadour", name: "Pompadour", category: "Classic", image_url: "/style-images/hair/pompadour.png", prompt: "A classic pompadour hairstyle with volume swept upward and back from the forehead, slicked sides, retro gentleman look" },
  { id: "hair-slick-back", name: "Slicked Back", category: "Classic", image_url: "/style-images/hair/slick-back.png", prompt: "A sleek slicked-back hairstyle with hair combed straight back using gel, smooth and polished, professional look" },
  { id: "hair-side-part", name: "Side Part", category: "Classic", image_url: "/style-images/hair/side-part.png", prompt: "A clean side-parted hairstyle with a defined part line, one side swept neatly, classic gentlemanly style" },
  { id: "hair-quiff", name: "Quiff", category: "Modern", image_url: "/style-images/hair/quiff.png", prompt: "A modern quiff hairstyle with voluminous hair swept upward at the front, shorter tapered sides, textured and stylish" },
  { id: "hair-undercut", name: "Undercut", category: "Modern", image_url: "/style-images/hair/undercut.png", prompt: "A sharp undercut hairstyle with long hair on top and very short buzzed sides, dramatic contrast, modern edgy look" },
  { id: "hair-fade", name: "High Fade", category: "Modern", image_url: "/style-images/hair/fade.png", prompt: "A high skin fade hairstyle with a gradual taper from skin at the sides to longer textured hair on top, clean and sharp" },
  { id: "hair-textured-crop", name: "Textured Crop", category: "Modern", image_url: "/style-images/hair/textured-crop.png", prompt: "A textured French crop hairstyle with choppy, layered fringe falling on the forehead, short sides, casual messy texture" },
  { id: "hair-man-bun", name: "Man Bun", category: "Modern", image_url: "/style-images/hair/man-bun.png", prompt: "A man bun hairstyle with long hair gathered and tied in a neat bun at the top or back of the head, clean undercut sides optional" },
  { id: "hair-curtain-bangs", name: "Curtain Bangs", category: "Trendy", image_url: "/style-images/hair/curtain-bangs.png", prompt: "Curtain bangs hairstyle with long bangs parted in the middle framing both sides of the face, flowing and face-framing, soft and natural" },
  { id: "hair-wolf-cut", name: "Wolf Cut", category: "Trendy", image_url: "/style-images/hair/wolf-cut.png", prompt: "A trendy wolf cut hairstyle with heavy layers, shaggy mullet-like shape, voluminous on top with wispy ends, effortlessly messy" },
  { id: "hair-shag", name: "Shag Cut", category: "Trendy", image_url: "/style-images/hair/shag.png", prompt: "A modern shag haircut with lots of layers, choppy bangs, and feathered ends, 70s-inspired rock-and-roll volume" },
  { id: "hair-pixie", name: "Pixie Cut", category: "Trendy", image_url: "/style-images/hair/pixie.png", prompt: "A chic pixie cut hairstyle, very short on the sides and back with slightly longer textured top, feminine and bold" },
  { id: "hair-bob", name: "Bob Cut", category: "Trendy", image_url: "/style-images/hair/bob.png", prompt: "A classic bob haircut at chin length, straight and sleek with blunt ends, clean and sophisticated" },
  { id: "hair-braids", name: "Box Braids", category: "Trendy", image_url: "/style-images/hair/braids.png", prompt: "Long box braids hairstyle with neat, uniform square-sectioned braids falling past the shoulders, stylish protective style" },
  { id: "hair-cornrows", name: "Cornrows", category: "Trendy", image_url: "/style-images/hair/cornrows.png", prompt: "Tight cornrow braids hairstyle with neat rows braided close to the scalp in straight parallel lines going back" },
  { id: "hair-mohawk", name: "Mohawk", category: "Modern", image_url: "/style-images/hair/mohawk.png", prompt: "A bold mohawk hairstyle with a tall strip of spiked hair running from front to back, completely shaved sides, punk rock style" },
  { id: "hair-afro", name: "Afro", category: "Classic", image_url: "/style-images/hair/afro.png", prompt: "A full, rounded natural afro hairstyle with voluminous natural curly textured hair forming a large symmetrical shape" },
  { id: "hair-long-waves", name: "Long Wavy", category: "Classic", image_url: "/style-images/hair/long-waves.png", prompt: "Long wavy hair flowing past the shoulders with natural loose waves, soft and flowing, beachy relaxed look" },
  { id: "hair-eren", name: "Eren Yeager", category: "Anime", image_url: "/style-images/hair/eren.png", prompt: "Eren Yeager (Attack on Titan Season 4) hairstyle: long dark brown hair tied in a loose man bun with messy strands falling around the face, intense look" },
  { id: "hair-mikasa", name: "Mikasa Ackerman", category: "Anime", image_url: "/style-images/hair/mikasa.png", prompt: "Mikasa Ackerman (Attack on Titan) hairstyle: short black bob cut with chin-length straight hair, side-swept bangs, sleek and sharp" },
  { id: "hair-levi", name: "Levi Ackerman", category: "Anime", image_url: "/style-images/hair/levi.png", prompt: "Levi Ackerman (Attack on Titan) hairstyle: black undercut with straight short hair on top falling forward, shaved sides, clean and sharp military look" },
  { id: "hair-light", name: "Light Yagami", category: "Anime", image_url: "/style-images/hair/light-yagami.png", prompt: "Light Yagami (Death Note) hairstyle: medium-length auburn/light brown straight hair with side-swept bangs, neat and stylish student look" },
  { id: "hair-l", name: "L Lawliet", category: "Anime", image_url: "/style-images/hair/l-lawliet.png", prompt: "L Lawliet (Death Note) hairstyle: messy, unkempt black hair sticking out in all directions, wild spiky bedhead look, covering the forehead" },
  { id: "hair-misa", name: "Misa Amane", category: "Anime", image_url: "/style-images/hair/misa.png", prompt: "Misa Amane (Death Note) hairstyle: long blonde hair in twin pigtails with bangs, gothic-lolita style, cute and edgy" },
  { id: "hair-naruto", name: "Naruto Uzumaki", category: "Anime", image_url: "/style-images/hair/naruto.png", prompt: "Naruto Uzumaki (Naruto Shippuden) hairstyle: spiky bright blonde hair sticking up in all directions, short and wild, energetic look" },
  { id: "hair-sasuke", name: "Sasuke Uchiha", category: "Anime", image_url: "/style-images/hair/sasuke.png", prompt: "Sasuke Uchiha (Naruto) hairstyle: dark black-blue spiky hair with long bangs framing the face and a duck-tail spike at the back" },
  { id: "hair-kakashi", name: "Kakashi Hatake", category: "Anime", image_url: "/style-images/hair/kakashi.png", prompt: "Kakashi Hatake (Naruto) hairstyle: gravity-defying silver/white spiky hair swept dramatically to one side and upward, tall and wild" },
  { id: "hair-goku", name: "Goku (Super Saiyan)", category: "Anime", image_url: "/style-images/hair/goku-ssj.png", prompt: "Goku Super Saiyan (Dragon Ball Z) hairstyle: dramatic spiky golden-blonde hair standing straight up in multiple sharp spikes, glowing and powerful" },
  { id: "hair-vegeta", name: "Vegeta", category: "Anime", image_url: "/style-images/hair/vegeta.png", prompt: "Vegeta (Dragon Ball Z) hairstyle: jet-black flame-shaped hair standing straight up in a tall widow's peak shape, rigid upward spikes" },
  { id: "hair-tanjiro", name: "Tanjiro Kamado", category: "Anime", image_url: "/style-images/hair/tanjiro.png", prompt: "Tanjiro Kamado (Demon Slayer) hairstyle: short burgundy-red hair with black tips, messy and slightly spiky, parted to the side" },
  { id: "hair-zenitsu", name: "Zenitsu Agatsuma", category: "Anime", image_url: "/style-images/hair/zenitsu.png", prompt: "Zenitsu Agatsuma (Demon Slayer) hairstyle: medium-length bright golden-yellow hair with orange tips, messy and slightly wavy" },
  { id: "hair-gojo", name: "Gojo Satoru", category: "Anime", image_url: "/style-images/hair/gojo.png", prompt: "Gojo Satoru (Jujutsu Kaisen) hairstyle: white/silver spiky hair swept upward and back, fluffy volume on top, stylish and effortless" },
  { id: "hair-yuji", name: "Yuji Itadori", category: "Anime", image_url: "/style-images/hair/yuji.png", prompt: "Yuji Itadori (Jujutsu Kaisen) hairstyle: short spiky pink-brown/salmon-colored undercut hair, natural and athletic look" },
  { id: "hair-luffy", name: "Monkey D. Luffy", category: "Anime", image_url: "/style-images/hair/luffy.png", prompt: "Monkey D. Luffy (One Piece) hairstyle: short messy jet-black hair sticking out wildly under a straw hat, wild and carefree" },
  { id: "hair-zoro", name: "Roronoa Zoro", category: "Anime", image_url: "/style-images/hair/zoro.png", prompt: "Roronoa Zoro (One Piece) hairstyle: very short cropped green/moss-colored hair, buzz-cut style, tough and warrior-like" },
  { id: "hair-deku", name: "Deku (Izuku)", category: "Anime", image_url: "/style-images/hair/deku.png", prompt: "Izuku Midoriya Deku (My Hero Academia) hairstyle: messy dark green curly hair, fluffy and wild with curls sticking up, youthful and energetic" },
  { id: "hair-todoroki", name: "Shoto Todoroki", category: "Anime", image_url: "/style-images/hair/todoroki.png", prompt: "Shoto Todoroki (My Hero Academia) hairstyle: split-colored hair — left half pure white and right half crimson red, straight and medium length with long bangs" },
];
