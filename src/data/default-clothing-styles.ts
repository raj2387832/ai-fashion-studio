export interface DefaultClothingStyle {
  id: string;
  name: string;
  category: string;
  image_url: string | null;
  prompt: string;
}

export const DEFAULT_CLOTHING_STYLES: DefaultClothingStyle[] = [
  { id: "default-tshirt", name: "T-Shirt", category: "Casual", image_url: "/style-images/tshirt.png", prompt: "A plain white cotton crew-neck t-shirt, relaxed fit, casual everyday wear" },
  { id: "default-hoodie", name: "Hoodie", category: "Casual", image_url: "/style-images/hoodie.png", prompt: "A comfortable oversized pullover hoodie in heather gray with a front kangaroo pocket" },
  { id: "default-bomber", name: "Bomber Jacket", category: "Streetwear", image_url: "/style-images/bomber.png", prompt: "A classic black satin bomber jacket with ribbed cuffs and collar, zip front" },
  { id: "default-leather-jacket", name: "Leather Jacket", category: "Streetwear", image_url: "/style-images/leather-jacket.png", prompt: "A fitted black leather biker jacket with silver zipper details and snap collar" },
  { id: "default-denim-jacket", name: "Denim Jacket", category: "Casual", image_url: "/style-images/denim-jacket.png", prompt: "A classic medium-wash blue denim trucker jacket with brass button closure" },
  { id: "default-suit", name: "Business Suit", category: "Formal", image_url: "/style-images/suit.png", prompt: "A tailored navy blue two-piece business suit with white dress shirt and silk tie" },
  { id: "default-tuxedo", name: "Tuxedo", category: "Formal", image_url: "/style-images/tuxedo.png", prompt: "A classic black tuxedo with satin lapels, white dress shirt, and black bow tie" },
  { id: "default-blazer", name: "Blazer & Chinos", category: "Formal", image_url: "/style-images/blazer.png", prompt: "A smart casual navy blazer paired with tan chinos and a light blue button-down shirt" },
  { id: "default-dress", name: "Evening Dress", category: "Formal", image_url: "/style-images/evening-dress.png", prompt: "An elegant floor-length black evening gown with a fitted silhouette and subtle shimmer" },
  { id: "default-cocktail", name: "Cocktail Dress", category: "Formal", image_url: "/style-images/cocktail-dress.png", prompt: "A knee-length red cocktail dress with a sweetheart neckline and A-line skirt" },
  { id: "default-saree", name: "Saree", category: "Traditional", image_url: "/style-images/saree.png", prompt: "A beautiful silk saree in deep maroon with intricate gold zari border and matching blouse" },
  { id: "default-kimono", name: "Kimono", category: "Traditional", image_url: "/style-images/kimono.png", prompt: "A traditional Japanese kimono in dark blue with cherry blossom floral pattern and obi sash" },
  { id: "default-hanbok", name: "Hanbok", category: "Traditional", image_url: "/style-images/hanbok.png", prompt: "A traditional Korean hanbok with a vibrant pink jeogori top and long flowing navy chima skirt" },
  { id: "default-kurta", name: "Kurta Pajama", category: "Traditional", image_url: "/style-images/kurta.png", prompt: "A white cotton kurta pajama set with subtle embroidery on the neckline, traditional Indian menswear" },
  { id: "default-sportswear", name: "Athletic Wear", category: "Athletic", image_url: "/style-images/athletic.png", prompt: "A sleek black athletic outfit: compression shirt, jogger pants, and running shoes" },
  { id: "default-gym", name: "Gym Tank & Shorts", category: "Athletic", image_url: "/style-images/gym.png", prompt: "A fitted gym tank top and basketball shorts in black, sporty athletic look" },
  { id: "default-yoga", name: "Yoga Outfit", category: "Athletic", image_url: "/style-images/yoga.png", prompt: "A pastel purple yoga outfit: seamless sports bra and high-waisted leggings, athleisure style" },
  { id: "default-streetwear", name: "Streetwear Set", category: "Streetwear", image_url: "/style-images/streetwear.png", prompt: "Urban streetwear outfit: oversized graphic tee, baggy cargo pants, chunky sneakers, and a snapback cap" },
  { id: "default-techwear", name: "Techwear", category: "Streetwear", image_url: "/style-images/techwear.png", prompt: "Futuristic techwear outfit: black tactical vest, waterproof cargo pants with straps, and combat boots" },
  { id: "default-vintage", name: "Vintage 70s", category: "Casual", image_url: "/style-images/vintage-70s.png", prompt: "A retro 1970s outfit: flared bell-bottom jeans, a patterned collared shirt with wide lapels" },
  { id: "default-grunge", name: "90s Grunge", category: "Casual", image_url: "/style-images/grunge.png", prompt: "A 90s grunge look: oversized flannel shirt, ripped jeans, band tee, and combat boots" },
  { id: "default-preppy", name: "Preppy", category: "Casual", image_url: "/style-images/preppy.png", prompt: "A preppy outfit: argyle sweater vest over a collared white shirt, khaki pants, loafers" },
  { id: "default-punk", name: "Punk Rock", category: "Streetwear", image_url: "/style-images/punk.png", prompt: "A punk rock outfit: studded leather vest, torn black jeans, band patches, chains, and Doc Martens boots" },
  { id: "default-aot-scout", name: "AOT Scout Regiment", category: "Anime", image_url: "/style-images/aot-scout.png", prompt: "Attack on Titan Survey Corps / Scout Regiment uniform: brown cropped jacket with the Wings of Freedom emblem on the back, white pants, knee-high brown leather boots, and 3D Maneuver Gear harness straps" },
  { id: "default-aot-military", name: "AOT Military Police", category: "Anime", image_url: "/style-images/aot-military.png", prompt: "Attack on Titan Military Police Brigade uniform: olive-green military jacket with unicorn emblem, white pants, and brown leather boots" },
  { id: "default-deathnote-light", name: "Light Yagami", category: "Anime", image_url: "/style-images/light-yagami.png", prompt: "Light Yagami (Death Note) outfit: a neat beige/tan blazer over a red-brown turtleneck sweater, dark slacks, smart student look, holding a black notebook" },
  { id: "default-deathnote-l", name: "L Lawliet", category: "Anime", image_url: "/style-images/l-lawliet.png", prompt: "L Lawliet (Death Note) signature outfit: oversized plain white long-sleeve shirt, baggy blue jeans, barefoot or simple sneakers, messy black hair, slouched posture" },
  { id: "default-naruto", name: "Naruto Uzumaki", category: "Anime", image_url: "/style-images/naruto.png", prompt: "Naruto Uzumaki Shippuden outfit: orange and black tracksuit jacket with zipper, orange pants, blue ninja sandals, and a Konoha leaf headband on forehead" },
  { id: "default-sasuke", name: "Sasuke Uchiha", category: "Anime", image_url: "/style-images/sasuke.png", prompt: "Sasuke Uchiha Shippuden outfit: white open-front shirt/kimono top with purple rope belt (obi), dark blue pants, and ninja sandals" },
  { id: "default-goku", name: "Goku (Dragon Ball)", category: "Anime", image_url: "/style-images/goku.png", prompt: "Son Goku Dragon Ball Z outfit: orange martial arts gi with blue undershirt, blue wristbands, blue boots, and a blue sash belt with the Turtle School kanji" },
  { id: "default-demonslayer", name: "Tanjiro Kamado", category: "Anime", image_url: "/style-images/tanjiro.png", prompt: "Tanjiro Kamado (Demon Slayer) outfit: a green-and-black checkered haori jacket over a black Demon Slayer Corps uniform, white leg wraps, and straw sandals" },
  { id: "default-jjk-gojo", name: "Gojo Satoru", category: "Anime", image_url: "/style-images/gojo.png", prompt: "Gojo Satoru (Jujutsu Kaisen) outfit: Jujutsu High navy blue uniform jacket with high collar, dark pants, and a black blindfold over the eyes" },
  { id: "default-onepiece-luffy", name: "Luffy (One Piece)", category: "Anime", image_url: "/style-images/luffy.png", prompt: "Monkey D. Luffy (One Piece) outfit: a red open vest/cardigan over bare chest, blue denim shorts, straw sandals, and his iconic straw hat" },
  { id: "default-mha-deku", name: "Deku (My Hero)", category: "Anime", image_url: "/style-images/deku.png", prompt: "Izuku Midoriya (My Hero Academia) hero costume: dark green full-body jumpsuit with white details, red utility belt, red high-top shoes, and his signature mask with long ear-like protrusions" },
  { id: "default-spy-loid", name: "Loid Forger", category: "Anime", image_url: "/style-images/loid-forger.png", prompt: "Loid Forger (Spy x Family) outfit: a sophisticated light gray three-piece suit with a green necktie, polished dress shoes, and a stylish trench coat" },
  { id: "default-chainsaw", name: "Denji (Chainsaw Man)", category: "Anime", image_url: "/style-images/denji.png", prompt: "Denji (Chainsaw Man) outfit: Public Safety Devil Hunter uniform — a white dress shirt with rolled-up sleeves, black necktie, dark pants, and an unbuttoned look" },
  { id: "default-toga", name: "Roman Toga", category: "Traditional", image_url: "/style-images/toga.png", prompt: "A classic white Roman toga draped elegantly with gold trim and a laurel wreath crown" },
  { id: "default-cyberpunk", name: "Cyberpunk", category: "Streetwear", image_url: "/style-images/cyberpunk.png", prompt: "A futuristic cyberpunk outfit: neon-accented black jacket with LED strips, holographic visor, tactical pants, and glowing boots" },
  { id: "default-medieval", name: "Medieval Knight", category: "Traditional", image_url: "/style-images/medieval.png", prompt: "A medieval knight outfit: polished silver plate armor with a chainmail underlay, a red cape, and a sword sheath at the hip" },
  { id: "default-pirate", name: "Pirate Captain", category: "Traditional", image_url: "/style-images/pirate.png", prompt: "A classic pirate captain outfit: a long red frock coat with gold trim, white ruffled shirt, black tricorn hat, brown leather boots, and a sword belt" },
];
