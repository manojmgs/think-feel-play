// questions.js — question bank extracted from index.html
const SETS = {
  early: [
    {q:"What invention helped people make fire easily?", opts:["Matches","Spoon","Map","Bicycle"], correct:0, accepted:["matches","match"], hint:"It makes a tiny flame quickly."},
    {q:"What tool was used before cars to travel far distances?", opts:["Horse cart","Toaster","Drone","Microscope"], correct:0, accepted:["horse cart","cart","wagon","chariot"], hint:"It uses animals to pull it."},
    {q:"What did people write with before pens?", opts:["Quill","Helmet","Tablet","Thermometer"], correct:0, accepted:["quill","quill pen","feather pen"], hint:"Often from a bird."},
    {q:"What helped grind grains into flour?", opts:["Stone mill","TV","Printer","Rocket"], correct:0, accepted:["stone mill","mill","hand mill"], hint:"Crushes grains into powder."},
    {q:"What showed time using the sun?", opts:["Sundial","Camera","Train","Phone"], correct:0, accepted:["sundial","sun dial"], hint:"Works when it’s sunny."},
    {q:"What lit homes before electricity?", opts:["Candle","Wi‑Fi","Robot","Elevator"], correct:0, accepted:["candle","candles","oil lamp","lamp"], hint:"It makes light with a flame."},
    {q:"What helped people cross rivers?", opts:["Bridge","Laptop","Scanner","GPS"], correct:0, accepted:["bridge","boat"], hint:"Go over or across water."},
    {q:"What carried water in ancient times?", opts:["Clay pot","Spaceship","Keyboard","Broom"], correct:0, accepted:["clay pot","pot","jug","bucket"], hint:"A container for water."},
    {q:"What helped cook food faster?", opts:["Fire","Cloud","Subway","Compass"], correct:0, accepted:["fire","stove","oven"], hint:"It gives heat."},
    {q:"What invention helped people travel across seas?", opts:["Ship","Smartwatch","Flashlight","Elevator"], correct:0, accepted:["ship","boat","sailboat"], hint:"Moves on water."},
    {q:"What invention helped carry heavy things?", opts:["Wheel","Laser","Tablet","Helmet"], correct:0, accepted:["wheel","the wheel"], hint:"A round thing that rolls."},
    {q:"What did people use to send messages long ago?", opts:["Letter","Microwave","Drone","MRI"], correct:0, accepted:["letter","letters","mail"], hint:"You can post it."}
  ],
  mid: [
    {q:"What travels on rails?", opts:["Train","Boat","Cloud","Helmet"], correct:0, accepted:["train","locomotive"], hint:"Choo‑choo!"},
    {q:"What machine helped make clothes faster?", opts:["Sewing machine","Compass","Sundial","Wheel"], correct:0, accepted:["sewing machine"], hint:"It stitches fabric."},
    {q:"What invention sent messages far away (before phones)?", opts:["Telegraph","Spoon","Subway","Candle"], correct:0, accepted:["telegraph","telegram"], hint:"It used coded signals."},
    {q:"What helped farmers plough fields faster?", opts:["Tractor","Camera","Rocket","Printer"], correct:0, accepted:["tractor"], hint:"A powerful farm vehicle."},
    {q:"What helps people see far objects in space?", opts:["Telescope","Toaster","Bicycle","Bucket"], correct:0, accepted:["telescope"], hint:"You look through it."},
    {q:"What invention printed books quickly?", opts:["Printing press","Phone","Bridge","Lamp"], correct:0, accepted:["printing press","press"], hint:"Makes many copies."},
    {q:"What device took early photographs?", opts:["Camera","Wheel","Train","Candle"], correct:0, accepted:["camera"], hint:"Click! A picture."},
    {q:"What invention helped humans fly?", opts:["Airplane","Clay pot","Sundial","Radio"], correct:0, accepted:["airplane","aeroplane","plane"], hint:"It has wings."},
    {q:"What machine used steam to do work?", opts:["Steam engine","Smartwatch","Cloud","Tablet"], correct:0, accepted:["steam engine","engine"], hint:"Uses hot steam power."},
    {q:"What invention carried people up tall buildings?", opts:["Elevator","Ship","Quill","Wheel"], correct:0, accepted:["elevator","lift"], hint:"Up and down in buildings."},
    {q:"What invention moved people under city streets?", opts:["Subway","Sundial","Candle","Bridge"], correct:0, accepted:["subway","metro","underground train"], hint:"A train below the city."},
    {q:"What invention helped people hear news/music at home?", opts:["Radio","Stone mill","Quill","Bucket"], correct:0, accepted:["radio"], hint:"Plays sound broadcasts."}
  ],
  modern: [
    {q:"What device lets us talk instantly far away?", opts:["Smartphone","Sundial","Stone mill","Cart"], correct:0, accepted:["smartphone","phone","mobile phone","cell phone"], hint:"In your pocket."},
    {q:"What invention helps us search information quickly?", opts:["Internet","Candle","Quill","Bridge"], correct:0, accepted:["internet","the internet","web"], hint:"Used with browsers."},
    {q:"What can learn patterns like humans (a little)?", opts:["AI","Wheel","Ship","Sewing machine"], correct:0, accepted:["ai","artificial intelligence"], hint:"Smart computer thinking."},
    {q:"What helps doctors see inside the body?", opts:["X‑ray","Sundial","Train","Radio"], correct:0, accepted:["x-ray","xray","mri","scan","scanner"], hint:"A medical scan picture."},
    {q:"What helps cars drive themselves?", opts:["Sensors","Clay pot","Quill","Candle"], correct:0, accepted:["sensors","cameras","ai","lidar","radar"], hint:"It ‘sees’ the road."},
    {q:"What invention helps people explore space?", opts:["Rocket","Wheel","Bridge","Cart"], correct:0, accepted:["rocket","space rocket"], hint:"Launches upward fast."},
    {q:"What device helps you attend online classes?", opts:["Laptop","Stone mill","Sundial","Ship"], correct:0, accepted:["computer","laptop","tablet"], hint:"Used for video calls."},
    {q:"What stores photos and files online?", opts:["Cloud storage","Candle","Quill","Wagon"], correct:0, accepted:["cloud","cloud storage"], hint:"Online storage (not the sky)."},
    {q:"What helps robots move and work?", opts:["Motors","Sundial","Clay pot","Letter"], correct:0, accepted:["motors","motor","ai","programming","code"], hint:"Power + instructions."},
    {q:"What wearable device can count steps?", opts:["Smartwatch","Bridge","Stone mill","Train"], correct:0, accepted:["smartwatch","fitness tracker","watch"], hint:"On your wrist."},
    {q:"What device can print objects from plastic?", opts:["3D printer","Candle","Cart","Quill"], correct:0, accepted:["3d printer","3-d printer","printer"], hint:"Builds layer by layer."},
    {q:"What helps video calls happen?", opts:["Internet","Stone mill","Sundial","Clay pot"], correct:0, accepted:["camera","microphone","internet"], hint:"Needs connection + video/sound."}
  ]
};

// expose for other scripts
window.TacTacSets = SETS;

