// Game Day Arcade: shared word subjects for the word games (Word Search, Word Scramble).
// Players pick a subject (or "Surprise me"), or make their own with a title and a word list.
// Saved on this device: gd-subjects (custom subjects, shared by the games) and gd-subject-<game> (the pick for each game).
(()=>{
  const BANK={
    'Animals':'ELEPHANT GIRAFFE TIGER ZEBRA KANGAROO PENGUIN DOLPHIN OCTOPUS RABBIT SQUIRREL MONKEY CAMEL LEOPARD GORILLA TURTLE PARROT HAMSTER BEAVER OTTER MOOSE BEAR WOLF LION PANDA CHEETAH DEER GOAT FROG DUCK SEAL MOLE MULE HARE LAMB COLT TOAD BULL CALF PONY MINK LYNX PUMA NEWT SLOTH HORSE SHEEP MOUSE SKUNK HIPPO RHINO KOALA LLAMA BISON HYENA SNAKE EAGLE SHARK WHALE BADGER DONKEY FERRET GERBIL JAGUAR WALRUS POSSUM COUGAR IGUANA LIZARD BOBCAT ALPACA COYOTE GOPHER WEASEL GAZELLE BUFFALO PANTHER RACCOON OSTRICH BABOON CHIPMUNK FLAMINGO HEDGEHOG MEERKAT GOLDFISH ANTELOPE ARMADILLO PORCUPINE CROCODILE ALLIGATOR CHIMPANZEE',
    'Food':'PIZZA PANCAKE BURRITO SPAGHETTI SANDWICH PRETZEL WAFFLE NOODLES TACO CHEESE BAGEL MUFFIN OMELET SALAD POPCORN CUPCAKE SUSHI PICKLE LASAGNA BROWNIE RICE SOUP BURGER MEATBALL STEAK BACON TOAST CANDY GRAVY BREAD CHIPS FRIES HONEY JELLY DONUT CEREAL YOGURT COOKIE CHILI STEW CAKE PASTA NACHOS GUMBO BISCUIT PUDDING HOTDOG KETCHUP',
    'Fruit':'APPLE BANANA CHERRY GRAPE LEMON MANGO ORANGE PEACH PEAR PLUM KIWI MELON PAPAYA LIME COCONUT APRICOT RASPBERRY BLUEBERRY PINEAPPLE STRAWBERRY WATERMELON GUAVA FIG DATE BERRY OLIVE NECTARINE TANGERINE GRAPEFRUIT CANTALOUPE LYCHEE QUINCE PERSIMMON CRANBERRY AVOCADO',
    'Space':'PLANET GALAXY COMET ASTEROID ROCKET ORBIT METEOR NEBULA SATURN JUPITER MARS VENUS MERCURY NEPTUNE URANUS ECLIPSE TELESCOPE ASTRONAUT GRAVITY MOON STAR EARTH UNIVERSE SUN PLUTO ALIEN COSMOS LUNAR SOLAR CRATER SHUTTLE SATELLITE ROVER LAUNCH CAPSULE',
    'Weather':'THUNDER LIGHTNING RAINBOW TORNADO HURRICANE BLIZZARD DRIZZLE SUNSHINE CLOUDY HAIL SLEET BREEZE HUMIDITY FORECAST DROUGHT MONSOON FROST STORM WINDY RAIN SNOW MIST CLIMATE COLD HEAT WARM GUST SLUSH ICICLE SUNNY CHILLY FREEZE TYPHOON CYCLONE THERMOMETER',
    'Music':'GUITAR PIANO DRUMS VIOLIN TRUMPET SAXOPHONE FLUTE CELLO BANJO HARMONICA MELODY RHYTHM CHORUS LYRICS TEMPO CONCERT ORCHESTRA BASS HARP TUBA CHOIR TROMBONE CLARINET SONG BAND BEAT NOTE TUNE SOLO JAZZ BLUES OPERA RADIO ALBUM BALLAD GOSPEL STEREO SPEAKER RAPPER',
    'Ocean':'WHALE SHARK CORAL SEAWEED JELLYFISH STARFISH LOBSTER CRAB OYSTER SEAHORSE TIDE WAVE REEF ISLAND ANCHOR LIGHTHOUSE SAILBOAT SHELL CURRENT SQUID DOLPHIN SAND SURF FISH KELP SALT BOAT PEARL SHORE BEACH CLAM STINGRAY WALRUS SEAL ORCA',
    'Kitchen':'SPATULA WHISK BLENDER TOASTER KETTLE SKILLET LADLE COLANDER OVEN FREEZER NAPKIN PLATTER TEASPOON GRATER APRON MICROWAVE DISHWASHER TONGS FORK SPOON SINK DISH BOWL KNIFE STOVE FRIDGE PLATE PITCHER COUNTER TIMER SPONGE',
    'Jobs':'DOCTOR TEACHER PILOT CHEF NURSE FARMER BARBER PLUMBER LAWYER DENTIST ENGINEER MECHANIC CARPENTER SCIENTIST ARTIST BAKER FIREFIGHTER LIBRARIAN CASHIER JUDGE BANKER SINGER COOK CLERK MAYOR GUARD TAILOR WAITER POLICE SOLDIER SURGEON JANITOR ACTOR DRIVER PAINTER',
    'Colors':'CRIMSON TURQUOISE LAVENDER MAGENTA ORANGE YELLOW PURPLE MAROON BEIGE SCARLET INDIGO VIOLET EMERALD SILVER GOLD TEAL NAVY OLIVE IVORY PEACH BLUE PINK GRAY RUST AQUA MINT LIME CORAL BLACK WHITE GREEN BROWN AMBER COPPER BRONZE CHARCOAL',
    'Countries':'CANADA MEXICO BRAZIL FRANCE JAPAN EGYPT KENYA CHINA INDIA ITALY SPAIN GERMANY AUSTRALIA PERU CHILE NORWAY IRELAND GREECE VIETNAM ICELAND JAMAICA GHANA NIGERIA CUBA OMAN FIJI MALI CHAD LAOS NEPAL HAITI KOREA SWEDEN POLAND TURKEY ARGENTINA PORTUGAL ENGLAND',
    'Nature':'MOUNTAIN RIVER FOREST VALLEY CANYON WATERFALL MEADOW DESERT VOLCANO GLACIER CAVE LAKE PRAIRIE SWAMP JUNGLE CLIFF PEBBLE MAPLE FERN TREE LEAF ROCK SAND HILL MOSS POND BUSH STONE CREEK OCEAN ISLAND BLOSSOM SUNSET',
    'Vehicles':'AIRPLANE BICYCLE SUBWAY TRAIN TRUCK HELICOPTER SCOOTER FERRY TAXI MOTORCYCLE TRACTOR CANOE YACHT TROLLEY SKATEBOARD KAYAK BLIMP SUBMARINE JEEP TRAM SHIP RAFT BOAT LIMO SEDAN ROCKET WAGON SLED JETSKI GOKART AMBULANCE',
    'Cars':'ENGINE WHEEL BRAKE TIRE MOTOR GEAR SEDAN COUPE PICKUP BUMPER CLUTCH HORN MUFFLER BATTERY RADIATOR HEADLIGHT WINDSHIELD TRUNK HOOD MIRROR GASOLINE CONVERTIBLE KEYS SEAT VALVE PISTON SPOILER',
    'At Home':'PILLOW BLANKET CURTAIN LAMP SOFA CARPET MIRROR CLOSET DRAWER BOOKSHELF CANDLE DOORBELL STAIRS ATTIC GARAGE CHIMNEY WINDOW LADDER CLOCK BATHTUB BASEMENT FIREPLACE DOOR SINK DESK ROOF TABLE CHAIR SHELF TOWEL COUCH FENCE PORCH',
    'Body':'ELBOW KNEE SHOULDER ANKLE WRIST THUMB EYEBROW NOSTRIL TONGUE TOOTH HEART BRAIN LUNGS SKELETON MUSCLE STOMACH FOREHEAD SPINE KNUCKLE HAND FOOT HEAD NECK CHIN LIPS HAIR NAIL CHEST FINGER LIVER KIDNEY',
    'School':'PENCIL ERASER NOTEBOOK BACKPACK TEACHER RECESS HOMEWORK LIBRARY SCIENCE HISTORY MATH SPELLING CRAYON RULER GLOBE CALENDAR LOCKER QUIZ LUNCHBOX CHALK DESK BOOK TEST BELL CLASS GRADE PAPER ESSAY PRINCIPAL STUDENT',
    'Garden':'TULIP ROSE DAISY SUNFLOWER LILY ORCHID SHOVEL RAKE HOSE SEEDS SOIL WORM BUTTERFLY LADYBUG WEED VINE TOMATO PUMPKIN MULCH HEDGE FENCE PANSY CARROT LETTUCE SPRINKLER',
    'Birds':'EAGLE ROBIN CARDINAL SPARROW PELICAN FLAMINGO OSTRICH PEACOCK PENGUIN PIGEON OWL HAWK FALCON PARROT TOUCAN SWAN GOOSE TURKEY CROW HUMMINGBIRD WOODPECKER SEAGULL DOVE WREN KIWI DUCK HERON QUAIL RAVEN STORK CRANE CONDOR VULTURE BLUEJAY MAGPIE PUFFIN',
    'Bugs':'ANT BEETLE CRICKET BUTTERFLY MOTH LADYBUG HORNET WASP FIREFLY DRAGONFLY MOSQUITO TERMITE SPIDER SCORPION CATERPILLAR GRASSHOPPER FLEA BEE CENTIPEDE GNAT TICK MITE ROACH LOUSE APHID CICADA LOCUST BEDBUG MANTIS EARWIG',
    'Dinosaurs':'RAPTOR FOSSIL TRICERATOPS STEGOSAURUS BRONTOSAURUS JURASSIC EXTINCT SKELETON CRETACEOUS PREDATOR HERBIVORE CARNIVORE CLAWS EGGS VOLCANO ASTEROID TAIL PALEONTOLOGY BONES TEETH HORNS DINO ROAR HERD SWAMP FERNS PTERODACTYL',
    'Clothes':'VEST BELT SOCK SCARF BOOTS SHIRT JACKET HOODIE GLOVES JERSEY BLAZER BEANIE SNEAKER SWEATER SANDALS PAJAMAS OVERALLS SWEATSHIRT JEANS NECKTIE COAT DRESS SKIRT SHORTS SLIPPERS ROBE BLOUSE',
    'Travel':'TRIP TENT TAXI BOAT HOTEL TRAIN BEACH CABIN PLANE CRUISE TICKET BRIDGE SUBWAY AIRPORT LUGGAGE COMPASS HIGHWAY JOURNEY VACATION PASSPORT SUITCASE ADVENTURE ROAD TOUR MOTEL RESORT CAMERA',
    'Movies':'ACTOR SCRIPT CAMERA POPCORN SEQUEL DIRECTOR TICKET SCENE COMEDY DRAMA HERO VILLAIN TRAILER PREMIERE STUNT CARTOON THEATER SCREEN HORROR MUSICAL FILM ROLE STAR PLOT CAST SCORE ACTRESS CINEMA SNACKS OSCAR',
    'Christmas':'SANTA REINDEER SLEIGH STOCKING TINSEL WREATH CANDYCANE COOKIES PRESENTS SNOWMAN ELF CAROL MISTLETOE GARLAND ORNAMENT CHIMNEY EGGNOG GINGERBREAD NORTHPOLE GIFT STAR BELL SNOW TREE ANGEL MERRY CANDLE HOLLY JOLLY',
    'Holidays':'BIRTHDAY HALLOWEEN THANKSGIVING EASTER VALENTINE CHRISTMAS HANUKKAH KWANZAA NEWYEAR FIREWORKS PARADE COSTUME TURKEY PUMPKIN PARTY CONFETTI GIFTS FEAST TOAST CAKE CANDY DANCE CANDLES FLAGS PICNIC',
    'Card Games':'SPADES HEARTS DIAMONDS CLUBS ACE KING QUEEN JACK JOKER TRUMP DEAL SHUFFLE TRICK BOOK BID WHIST RUMMY POKER DECK HAND PARTNER ACES SUIT SPIT',
    'Sports':'GOAL PUNT DUNK SNAP SACK TEAM SCORE COACH PITCH LAYUP SPIKE BLITZ RELAY SKATE TACKLE HUDDLE SOCCER TENNIS HOCKEY BOXING GOALIE TROPHY JERSEY STADIUM REFEREE OVERTIME CHAMPION',
    'Football':'TOUCHDOWN FUMBLE PUNT KICKOFF BLITZ HUDDLE SAFETY FIELDGOAL ENDZONE SACK SNAP TACKLE RECEIVER LINEMAN HELMET PYLON GRIDIRON DOWNS PASS REFEREE BALL GAME KICK DRIVE YARDS BLOCK COACH QUARTERBACK',
    'Basketball':'DUNK REBOUND LAYUP DRIBBLE ASSIST JUMPSHOT FREETHROW BACKBOARD HOOP CENTER GUARD FORWARD BLOCK STEAL COURT BUZZER TIPOFF ALLEYOOP TRAVEL SHOT FOUL PASS SCORE POINT HUSTLE',
    'Baseball':'HOMERUN PITCHER CATCHER DUGOUT BULLPEN STRIKE INNING SHORTSTOP BUNT DIAMOND GLOVE SLIDER CURVEBALL OUTFIELD MOUND BATTER DOUBLE TRIPLE UMPIRE BASE BALL HOME OUTS PITCH SWING CATCH FIELD SINGLE',
    'Soccer':'GOAL KEEPER PENALTY CORNER HEADER OFFSIDE STRIKER DEFENDER MIDFIELD VOLLEY FREEKICK PITCH CLEATS REFEREE DRIBBLE CROSS SHINGUARD REDCARD KICK BALL SAVE PASS SHOT GOALIE JERSEY'
  };
  const PRESET={};for(const k in BANK)PRESET[k]=BANK[k].split(' ');
  const RANDOM='Surprise me';
  const get=k=>{try{return localStorage.getItem(k)}catch(e){return null}};
  const set=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
  const clean=w=>String(w).toUpperCase().replace(/[^A-Z]/g,'');
  function customs(){try{const a=JSON.parse(get('gd-subjects')||'[]');return Array.isArray(a)?a.filter(x=>x&&x.title&&Array.isArray(x.words)):[]}catch(e){return[]}}
  function saveCustoms(a){set('gd-subjects',JSON.stringify(a.slice(-30)));}
  function all(){const o={};for(const k in PRESET)o[k]=PRESET[k];for(const c of customs())o[c.title]=c.words.map(clean).filter(w=>w.length>=3);return o;}

  const css=`
.ws-sub{position:fixed;inset:0;z-index:60;background:rgba(6,10,8,.82);display:flex;align-items:flex-end;justify-content:center;
  padding:max(12px,env(safe-area-inset-top,0px)) max(12px,env(safe-area-inset-right,0px)) max(12px,env(safe-area-inset-bottom,0px)) max(12px,env(safe-area-inset-left,0px))}
.ws-sub[hidden]{display:none!important}
.ws-sheet{width:min(560px,100%);max-height:100%;overflow-y:auto;background:var(--panel,#16221b);border:1px solid var(--line,#2a3a30);border-radius:10px;padding:16px;display:flex;flex-direction:column;gap:12px;-webkit-user-select:text;user-select:text}
.ws-sheet h2{font-family:var(--display);font-weight:400;font-size:24px;margin:0;color:var(--gold,#f2b33d)}
.ws-sheet p{margin:0;color:var(--muted,#9fb1a5);font-size:16px;font-weight:500;line-height:1.3}
.ws-chips{display:flex;flex-wrap:wrap;gap:8px}
.ws-chips button{width:auto;font-family:var(--body);font-weight:700;font-size:17px;letter-spacing:.04em;padding:10px 14px;min-height:44px;background:var(--ink,#0d1511);color:var(--chalk,#f3efe4);border:1px solid var(--line,#2a3a30);border-radius:22px}
.ws-chips button.on{background:var(--gold,#f2b33d);color:#1b1405;border-color:var(--gold,#f2b33d)}
.ws-chips button.mine{border-style:dashed}
.ws-sheet h3{margin:4px 0 0;font-family:var(--body);font-size:14px;letter-spacing:.14em;text-transform:uppercase;color:var(--muted,#9fb1a5)}
.ws-form{display:flex;flex-direction:column;gap:8px;border-top:1px solid var(--line,#2a3a30);padding-top:12px}
.ws-form label{font-weight:700;font-size:15px;letter-spacing:.04em;color:var(--chalk,#f3efe4)}
.ws-form input,.ws-form textarea{font:500 17px var(--body);width:100%;padding:10px 12px;border-radius:6px;border:1px solid var(--line,#2a3a30);background:var(--ink,#0d1511);color:var(--chalk,#f3efe4)}
.ws-form textarea{min-height:90px;resize:vertical}
.ws-err{color:var(--bad,#e2556a)!important;font-weight:700!important}
.ws-row{display:flex;gap:8px}.ws-row button{flex:1}
.ws-ghost{background:var(--ink,#0d1511)!important;color:var(--chalk,#f3efe4)!important;border:1px solid var(--line,#2a3a30)!important;font-size:17px!important}
.ws-del{background:transparent!important;color:#ff8a98!important;border:1px solid #5a2a32!important;font-size:16px!important}
`;
  let st=null;
  function esc(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}

  window.GDSubjects={
    RANDOM,
    all,
    // the saved pick for this game ("Surprise me" if none, or if a custom subject was deleted)
    choice(game){const c=get('gd-subject-'+game);return c&&all()[c]?c:RANDOM;},
    // which subject to play next: the pick, or a random one (not the same as last time)
    next(game,last){const c=this.choice(game);if(c!==RANDOM)return c;const n=Object.keys(PRESET).filter(k=>k!==last);return n[Math.floor(Math.random()*n.length)];},
    words(name){return (all()[name]||[]).map(clean).filter(w=>w.length>=3);},
    // fresh picks: n words from the subject, close to the lo-hi length, skipping words this game showed recently.
    // Remembers what was shown (gd-seen-<game>-<subject>) and starts over only once every fitting word has had a turn.
    pick(game,name,n,lo,hi){
      const ws=[...new Set(this.words(name))],key='gd-seen-'+game+'-'+name;
      let seen=[];try{seen=JSON.parse(get(key)||'[]');if(!Array.isArray(seen))seen=[];}catch(e){seen=[];}
      const sh=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
      // widen the length range until there's plenty to choose from (at least 3x what's needed, or everything)
      let a=lo,b=hi,pool=[];
      for(let grow=0;grow<12;grow++){pool=ws.filter(w=>w.length>=a&&w.length<=b);if(pool.length>=Math.min(ws.length,n*3))break;if(grow%2)b++;else a=Math.max(3,a-1);}
      if(pool.length<n)pool=ws.slice();
      let fresh=sh(pool.filter(w=>!seen.includes(w)));
      if(fresh.length<n){seen=seen.filter(w=>!pool.includes(w));fresh=fresh.concat(sh(pool.filter(w=>!fresh.includes(w))));}
      // favor lengths inside the level's range, but keep it mixed
      const off=w=>w.length<lo?lo-w.length:w.length>hi?w.length-hi:0;
      const out=fresh.slice(0,Math.max(n*2,n)).sort((x,y)=>off(x)-off(y)).slice(0,n);
      set(key,JSON.stringify(seen.concat(out).slice(-200)));
      return sh(out);
    },
    // opens the picker; onPick(name) is called after the player picks
    open(game,onPick){
      if(!st){st=document.createElement('style');st.textContent=css;document.head.appendChild(st);}
      const box=document.createElement('div');box.className='ws-sub';box.setAttribute('role','dialog');box.setAttribute('aria-modal','true');box.setAttribute('aria-label','Pick a subject');
      document.body.appendChild(box);window.GD_PAUSED=true;
      const close=()=>{box.remove();window.GD_PAUSED=false;};
      function draw(err){
        const cur=GDSubjects.choice(game),mine=customs();
        box.innerHTML='<div class="ws-sheet">'+
          '<h2>Pick a subject</h2><p>Every puzzle uses words from the subject you pick. Your level keeps going either way.</p>'+
          '<div class="ws-chips">'+['<button type="button" data-t="'+RANDOM+'" class="'+(cur===RANDOM?'on':'')+'">'+RANDOM+'</button>'].concat(Object.keys(PRESET).map(k=>'<button type="button" data-t="'+esc(k)+'" class="'+(cur===k?'on':'')+'">'+esc(k)+'</button>')).join('')+'</div>'+
          (mine.length?'<h3>Your subjects</h3><div class="ws-chips">'+mine.map(c=>'<button type="button" class="mine '+(cur===c.title?'on':'')+'" data-t="'+esc(c.title)+'">'+esc(c.title)+'</button>').join('')+'</div>':'')+
          '<form class="ws-form" novalidate><h3 style="margin:0">Make your own</h3>'+
          '<label for="wsT">Subject title</label><input id="wsT" maxlength="30" placeholder="e.g. Family names, Barbershop, Cookout" autocomplete="off">'+
          '<label for="wsW">Words (commas or one per line, 3+ letters, at least 5)</label><textarea id="wsW" placeholder="clippers, fade, razor, comb, lineup, beard"></textarea>'+
          (err?'<p class="ws-err">'+esc(err)+'</p>':'')+
          '<p>Type a built-in title like “Space” with no words to use its list. Type one of your titles again to change its words.</p>'+
          '<div class="ws-row"><button type="submit">SAVE &amp; PLAY</button></div></form>'+
          (cur!==RANDOM&&!PRESET[cur]?'<button type="button" class="ws-del" data-del="1">DELETE “'+esc(cur)+'”</button>':'')+
          '<button type="button" class="ws-ghost" data-close="1">CANCEL</button></div>';
      }
      function pick(t){set('gd-subject-'+game,t);close();onPick&&onPick(t);}
      box.addEventListener('click',e=>{
        if(e.target===box){close();return;}
        const b=e.target.closest('button');if(!b)return;
        if(b.dataset.close){close();return;}
        if(b.dataset.del){const c=GDSubjects.choice(game);saveCustoms(customs().filter(x=>x.title!==c));set('gd-subject-'+game,RANDOM);draw();return;}
        if(b.dataset.t)pick(b.dataset.t);
      });
      box.addEventListener('submit',e=>{
        e.preventDefault();
        const title=box.querySelector('#wsT').value.trim().replace(/\s+/g,' '),raw=box.querySelector('#wsW').value;
        if(!title)return draw('Give your subject a title.');
        const pre=Object.keys(PRESET).find(k=>k.toLowerCase()===title.toLowerCase());
        const words=[...new Set(raw.split(/[,;\n]+/).map(clean).filter(w=>w.length>=3&&w.length<=14))];
        if(!words.length&&pre)return pick(pre);
        if(pre)return draw('“'+pre+'” is already a built-in subject. Give yours a different title.');
        if(words.length<5)return draw('Add at least 5 words with 3 or more letters each.');
        const t=title===RANDOM?title+'!':title;
        saveCustoms(customs().filter(x=>x.title.toLowerCase()!==t.toLowerCase()).concat({title:t,words}));
        pick(t);
      });
      addEventListener('keydown',function k(e){if(e.key==='Escape'&&box.isConnected){close();removeEventListener('keydown',k);}});
      draw();
    }
  };
})();
