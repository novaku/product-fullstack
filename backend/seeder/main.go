package main

import (
	"fmt"
	"log"
	"math/rand"
	"strings"
	"time"

	"github.com/novaherdi/product-fullstack/backend/internal/config"
	"github.com/novaherdi/product-fullstack/backend/internal/database"
	"github.com/novaherdi/product-fullstack/backend/internal/models"
	"gorm.io/gorm"
)

var rng = rand.New(rand.NewSource(time.Now().UnixNano()))

// -----------------------------------------------------------------------
// Category seed data
// -----------------------------------------------------------------------
type categoryDef struct {
	slug        string
	name        string
	description string
	imageURL    string
}

var categories = []categoryDef{
	{"keyboard", "Keyboard", "Mechanical and membrane keyboards for gaming and productivity", "https://images.unsplash.com/photo-1541140532154-b024d705b90a?w=400"},
	{"mouse", "Mouse", "Gaming mice, office mice and wireless mice", "https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=400"},
	{"headset", "Headset", "Gaming and professional headsets with surround sound", "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400"},
	{"monitor", "Monitor", "Gaming monitors, professional displays and ultrawide screens", "https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=400"},
	{"webcam", "Webcam", "HD and 4K webcams for streaming, gaming and video conferencing", "https://images.unsplash.com/photo-1611532736597-de2d4265fba3?w=400"},
	{"speaker", "Speaker", "Desktop speakers, soundbars and Bluetooth speakers for PC", "https://images.unsplash.com/photo-1545454675-3531b543be5d?w=400"},
	{"microphone", "Microphone", "USB and XLR microphones for streaming, podcasting and recording", "https://images.unsplash.com/photo-1590602847861-f357a9332bbc?w=400"},
	{"mouse-pad", "Mouse Pad", "Gaming mouse pads, large desk mats and RGB mouse pads", "https://images.unsplash.com/photo-1585771724684-38269d6639fd?w=400"},
	{"usb-hub", "USB Hub", "USB hubs, docking stations and port expanders", "https://images.unsplash.com/photo-1625895197185-efcec01cffe0?w=400"},
	{"controller", "Controller", "Game controllers and gamepads for PC and console gaming", "https://images.unsplash.com/photo-1580234811497-9df7fd2f357e?w=400"},
}

// upsertCategories ensures all categories exist in the DB, inserting any that are missing.
func upsertCategories(db *gorm.DB) {
	for _, cat := range categories {
		var existing models.Category
		result := db.Where("slug = ?", cat.slug).First(&existing)
		if result.Error != nil {
			// Not found — insert
			newCat := models.Category{
				Name:        cat.name,
				Slug:        cat.slug,
				Description: cat.description,
				ImageURL:    cat.imageURL,
			}
			if err := db.Create(&newCat).Error; err != nil {
				log.Fatalf("Failed to insert category %s: %v", cat.slug, err)
			}
			log.Printf("Inserted category: %s", cat.slug)
		}
	}
}

// -----------------------------------------------------------------------
// Product templates per category
// -----------------------------------------------------------------------
type productTemplate struct {
	namePrefix  string
	brand       string
	minPrice    int64
	maxPrice    int64
	descFmt     string
	weightRange [2]float64 // grams min, max
}

var keyboards = []productTemplate{
	{"Pro X TKL", "Logitech", 850_000, 2_200_000, "Tenkeyless mechanical keyboard with %s switches, RGB backlight and detachable cable", [2]float64{700, 900}},
	{"BlackWidow V4", "Razer", 1_200_000, 3_500_000, "Full-size mechanical keyboard with Razer %s switches and Chroma RGB per-key lighting", [2]float64{1100, 1400}},
	{"K70 RGB MK.2", "Corsair", 1_100_000, 2_800_000, "Gaming mechanical keyboard with Cherry MX %s switches and aircraft-grade aluminium frame", [2]float64{1050, 1250}},
	{"Alloy Origins 65", "HyperX", 750_000, 1_800_000, "65%% compact mechanical keyboard with HyperX %s switches and USB-C connectivity", [2]float64{600, 750}},
	{"Apex Pro TKL", "SteelSeries", 1_500_000, 4_200_000, "World's fastest keyboard with adjustable OmniPoint %s switches per key", [2]float64{800, 950}},
	{"ROG Strix Scope II", "ASUS ROG", 1_300_000, 3_000_000, "Gaming keyboard with ROG NX %s switches and Stealth Key for quick app switching", [2]float64{950, 1100}},
	{"Vigor GK50 Elite", "MSI", 650_000, 1_600_000, "Mechanical gaming keyboard with Kailh %s switches and per-key RGB lighting", [2]float64{750, 900}},
	{"Huntsman Mini", "Razer", 1_000_000, 2_600_000, "60%% form-factor keyboard with Razer Analog Optical %s switches and doubleshot PBT keycaps", [2]float64{520, 680}},
	{"K4 RGB", "Redragon", 250_000, 650_000, "Budget-friendly mechanical keyboard with Outemu %s switches and rainbow RGB backlight", [2]float64{900, 1050}},
	{"MK770", "Cooler Master", 900_000, 2_400_000, "Wireless tri-mode mechanical keyboard with Kailh %s switches and south-facing RGB", [2]float64{820, 980}},
}

var mice = []productTemplate{
	{"G502 X Plus", "Logitech", 900_000, 2_200_000, "Wireless gaming mouse with LIGHTFORCE hybrid switches and LIGHTSPEED wireless, 25600 DPI", [2]float64{89, 95}},
	{"DeathAdder V3", "Razer", 850_000, 2_000_000, "Ergonomic gaming mouse with Razer Focus Pro 30K optical sensor and 90-hour battery", [2]float64{55, 62}},
	{"Dark Core RGB Pro", "Corsair", 750_000, 1_800_000, "Wireless gaming mouse with 18000 DPI sensor and Qi wireless charging support", [2]float64{133, 145}},
	{"Pulsefire Haste 2", "HyperX", 450_000, 1_200_000, "Ultra-light honeycomb gaming mouse with 26000 DPI sensor, only 53g", [2]float64{53, 60}},
	{"Aerox 5 Wireless", "SteelSeries", 1_200_000, 2_800_000, "Super lightweight wireless mouse with AquaBarrier IP54 water resistance and 9 programmable buttons", [2]float64{74, 82}},
	{"Gladius III", "ASUS ROG", 650_000, 1_600_000, "Ergonomic gaming mouse with ROG AimPoint 36000 DPI sensor and swappable click switches", [2]float64{89, 100}},
	{"Clutch GM51 Lightweight", "MSI", 550_000, 1_400_000, "Ultra-lightweight gaming mouse at 61g with PixArt PAW3395 sensor and dual-mode connectivity", [2]float64{61, 68}},
	{"Basilisk V3 X HyperSpeed", "Razer", 700_000, 1_700_000, "Wireless gaming mouse with 18000 DPI Focus X optical sensor and 285-hour battery life", [2]float64{85, 95}},
	{"M711-FPS", "Redragon", 150_000, 400_000, "Budget gaming mouse with 10000 DPI sensor, 7 programmable buttons and braided cable", [2]float64{110, 128}},
	{"MM711", "Cooler Master", 300_000, 800_000, "Ultra-lightweight honeycomb gaming mouse with PixArt PMW3389 16000 DPI sensor", [2]float64{60, 67}},
}

var headsets = []productTemplate{
	{"Astro A50 X", "Logitech", 3_500_000, 6_500_000, "Premium wireless gaming headset with LIGHTSPEED and Bluetooth dual connection, 24-hour battery", [2]float64{374, 420}},
	{"BlackShark V2 Pro", "Razer", 2_200_000, 4_500_000, "Wireless gaming headset with Razer HyperClear Supercardioid mic and 70-hour battery life", [2]float64{320, 368}},
	{"Virtuoso RGB Wireless XT", "Corsair", 2_000_000, 4_200_000, "High-fidelity wireless gaming headset with 50mm neodymium drivers and Dolby Atmos", [2]float64{360, 400}},
	{"Cloud Alpha Wireless", "HyperX", 2_000_000, 3_800_000, "Wireless gaming headset with 300-hour battery life and HyperX dual chamber drivers", [2]float64{300, 340}},
	{"Arctis Nova Pro Wireless", "SteelSeries", 3_800_000, 7_000_000, "Multi-system wireless gaming headset with active noise cancellation and hot-swap battery", [2]float64{338, 382}},
	{"ROG Delta S Wireless", "ASUS ROG", 1_800_000, 3_500_000, "Wireless gaming headset with AI beamforming microphone and 7.1 surround sound", [2]float64{290, 336}},
	{"HS80 RGB Wireless", "Corsair", 1_500_000, 3_000_000, "Premium wireless gaming headset with broadcast-quality microphone and Dolby Audio 7.1", [2]float64{340, 382}},
	{"Evolution Wireless", "Jabra", 4_500_000, 8_000_000, "Professional wireless headset with active noise cancellation for work from home", [2]float64{278, 310}},
	{"Game ONE", "Sennheiser", 1_800_000, 3_500_000, "Open-back gaming headset with XXL velvet ear cushions and noise-cancelling microphone", [2]float64{262, 302}},
	{"Cloud Stinger 2", "HyperX", 450_000, 950_000, "Lightweight gaming headset with 40mm angled drivers and rotary volume control, entry-level", [2]float64{275, 310}},
}

var monitors = []productTemplate{
	{"27GP850P-B", "LG", 4_500_000, 7_500_000, "27-inch QHD IPS gaming monitor with 165Hz refresh rate, 1ms GtG and NVIDIA G-Sync Compatible", [2]float64{4200, 5800}},
	{"ROG Swift PG279QM", "ASUS ROG", 8_500_000, 14_000_000, "27-inch QHD IPS gaming monitor with 240Hz refresh rate, Fast IPS technology and G-Sync", [2]float64{5800, 7200}},
	{"Odyssey G7", "Samsung", 6_000_000, 11_000_000, "32-inch QLED curved gaming monitor with 240Hz, 1ms response time and HDR600", [2]float64{7200, 9500}},
	{"XG2431", "ViewSonic", 3_500_000, 6_500_000, "24-inch FHD IPS gaming monitor with 165Hz, 1ms and VESA DisplayHDR 400 support", [2]float64{3800, 4500}},
	{"Optix MAG274QRF-QD", "MSI", 5_000_000, 9_000_000, "27-inch QHD IPS Quantum Dot gaming monitor with 165Hz and AMD FreeSync Premium Pro", [2]float64{5200, 6400}},
	{"ProArt PA279CRV", "ASUS", 7_000_000, 12_000_000, "27-inch 4K UHD IPS professional monitor with 99%% DCI-P3 colour accuracy and USB-C 96W", [2]float64{5600, 6800}},
	{"U2722D", "Dell", 5_500_000, 9_500_000, "27-inch 4K UHD IPS business monitor with USB-C hub and InfinityEdge bezel design", [2]float64{5100, 6200}},
	{"EX2710Q", "BenQ", 4_800_000, 8_000_000, "27-inch QHD IPS gaming monitor with 165Hz, HDRi and AQCOLOR certified display quality", [2]float64{4600, 5500}},
	{"MAG 274QRFD", "MSI", 4_500_000, 7_800_000, "27-inch QHD gaming monitor with 165Hz Rapid IPS panel and Night Vision technology", [2]float64{4800, 5800}},
	{"TUF Gaming VG27AQZ", "ASUS", 3_800_000, 6_500_000, "27-inch WQHD IPS gaming monitor with 165Hz, Extreme Low Motion Blur and FreeSync Premium", [2]float64{4300, 5200}},
}

var webcams = []productTemplate{
	{"Brio 4K", "Logitech", 1_800_000, 3_500_000, "4K Ultra HD webcam with HDR, Windows Hello support and 5x digital zoom", [2]float64{63, 75}},
	{"Kiyo Pro Ultra", "Razer", 2_500_000, 4_200_000, "4K webcam with 2.1 aperture and Sony Starvis 2 CMOS sensor for low-light streaming", [2]float64{100, 130}},
	{"C920s HD Pro", "Logitech", 850_000, 1_600_000, "1080p 30fps webcam with dual stereo mics, privacy shutter and autofocus", [2]float64{162, 185}},
	{"MEVO Core", "Logitech", 3_500_000, 6_000_000, "Streaming camera with multi-scene switching, built-in mic array and direct streaming support", [2]float64{398, 450}},
	{"FaceCam Pro", "Elgato", 2_800_000, 5_200_000, "4K60 webcam with SONY sensor, interchangeable lens mount and Elgato Hub integration", [2]float64{160, 200}},
	{"C925e Business Webcam", "Logitech", 650_000, 1_200_000, "Business-grade 1080p webcam with H.264 compression and Right Light 2 technology", [2]float64{156, 175}},
	{"StreamCam", "Logitech", 1_500_000, 2_800_000, "1080p 60fps vertical or horizontal webcam with smart auto-framing for streaming", [2]float64{175, 200}},
	{"PVA40R", "Jabra", 3_000_000, 5_500_000, "4K AI webcam with auto-framing, background replacement and Jabra Direct management", [2]float64{130, 165}},
	{"AVerMedia Live Streamer CAM 513", "AVerMedia", 1_200_000, 2_400_000, "4K HDR webcam with 94-degree FOV and AI noise-cancelling microphone", [2]float64{140, 168}},
	{"HD Pro Webcam C920", "Logitech", 750_000, 1_400_000, "Full HD 1080p/30fps webcam with Carl Zeiss lens and H.264 compression", [2]float64{162, 185}},
}

var speakers = []productTemplate{
	{"Multimedia Speaker Z407", "Logitech", 750_000, 1_500_000, "Bluetooth computer speakers with subwoofer, 40W RMS total and USB-C charging", [2]float64{1800, 2200}},
	{"Leviathan V2 X", "Razer", 1_200_000, 2_400_000, "USB-C soundbar with Chroma RGB lighting, THX spatial audio and ClearCast mic", [2]float64{900, 1100}},
	{"A50 GX Wireless", "Corsair", 1_500_000, 3_000_000, "Gaming desk speaker with RGB lighting, virtual 7.1 surround and Bluetooth 5.0", [2]float64{1200, 1500}},
	{"Companion 2 Series III", "Bose", 1_800_000, 3_500_000, "Desktop multimedia speakers with outstanding sound quality and proprietary TrueSpace technology", [2]float64{1100, 1300}},
	{"Creative Pebble Plus", "Creative", 450_000, 950_000, "Minimalist 2.1 desktop speakers with far-field drivers and down-firing subwoofer", [2]float64{1400, 1700}},
	{"Nommo Chroma V2", "Razer", 2_500_000, 5_000_000, "2.1 PC gaming speakers with full-range 3-inch drivers, RGB Chroma and optical input", [2]float64{2200, 2600}},
	{"Audioengine A2+", "Audioengine", 3_500_000, 6_000_000, "Premium powered desktop speakers with USB DAC, Bluetooth 5.0 and built-in headphone amp", [2]float64{2000, 2400}},
	{"Klipsch ProMedia 2.1 THX", "Klipsch", 4_000_000, 7_000_000, "THX certified desktop speakers with 200W subwoofer and 30-year track record", [2]float64{6000, 7500}},
	{"Edifier R1280T", "Edifier", 900_000, 1_800_000, "Powered bookshelf speakers with dual RCA input, remote control and wood finish", [2]float64{3600, 4200}},
	{"Logitech G560", "Logitech", 1_200_000, 2_500_000, "LIGHTSYNC PC gaming speakers with game-driven RGB lighting and 240-degree immersive light", [2]float64{1950, 2350}},
}

var microphones = []productTemplate{
	{"Blue Yeti X", "Blue", 2_000_000, 3_800_000, "Professional USB microphone with four pickup patterns, high-res LED metering and Blue VO!CE", [2]float64{1550, 1750}},
	{"Seiren V3 Chroma", "Razer", 1_800_000, 3_500_000, "USB condenser microphone with Chroma RGB, supercardioid polar pattern and tap-to-mute", [2]float64{500, 620}},
	{"Elgato Wave:3", "Elgato", 1_600_000, 3_000_000, "Premium USB condenser microphone with Clipguard anti-distortion technology and Wave Link mixer", [2]float64{440, 520}},
	{"HyperX QuadCast S", "HyperX", 1_400_000, 2_800_000, "USB condenser microphone with RGB lighting, anti-vibration shock mount and tap-to-mute", [2]float64{702, 780}},
	{"AT2020USB+", "Audio-Technica", 1_200_000, 2_400_000, "USB condenser microphone with built-in headphone monitor, 16-bit 44.1/48kHz resolution", [2]float64{386, 440}},
	{"NT-USB Mini", "RODE", 1_500_000, 2_800_000, "Studio-quality USB microphone with magnetic desktop stand and detachable USB-C cable", [2]float64{295, 350}},
	{"Yeti Nano", "Blue", 1_200_000, 2_200_000, "Premium compact USB microphone with cardioid and omnidirectional modes, ideal for podcasting", [2]float64{440, 520}},
	{"Snowball iCE", "Blue", 600_000, 1_200_000, "Plug-and-play USB microphone with cardioid pickup pattern and custom stand", [2]float64{460, 520}},
	{"SoloCast", "HyperX", 550_000, 1_100_000, "USB condenser microphone with cardioid polar pattern, tap-to-mute and LED indicator", [2]float64{242, 292}},
	{"Pebble USB Microphone", "Creative", 350_000, 750_000, "Compact USB desktop microphone with omnidirectional pickup and easy plug-and-play setup", [2]float64{190, 240}},
}

var mousePads = []productTemplate{
	{"G840 XL Gaming Mouse Pad", "Logitech", 350_000, 750_000, "Extra large gaming mouse pad 900x400mm with consistent surface texture and rubber base", [2]float64{370, 430}},
	{"Strider Chroma Speed", "Razer", 750_000, 1_500_000, "Hybrid gaming mouse mat with Speedweave fabric, Chroma RGB edge lighting and non-slip base", [2]float64{350, 420}},
	{"MM350 Pro Extended XL", "Corsair", 350_000, 750_000, "Cordura fabric mouse pad 930x400mm with spill-resistant surface and stitched edges", [2]float64{540, 610}},
	{"Fury S Pro", "HyperX", 250_000, 600_000, "High-performance gaming mouse pad with micro-woven surface and anti-fray stitching", [2]float64{360, 430}},
	{"QcK Prism XL", "SteelSeries", 400_000, 900_000, "Dual-surface gaming mouse pad with Chroma RGB, 900x300mm and micro-woven cloth", [2]float64{800, 950}},
	{"ROG Sheath BLK", "ASUS ROG", 450_000, 1_000_000, "XXL gaming mouse pad 900x440mm with smooth micro-texture and anti-fray stitching", [2]float64{710, 820}},
	{"Hard Pad MP860", "MSI", 350_000, 800_000, "RGB illuminated hard gaming mouse pad with water-resistant surface and USB passthrough", [2]float64{650, 750}},
	{"Redragon P016 Flick XXL", "Redragon", 150_000, 400_000, "XXL desk mat 1200x600mm with non-slip base and soft surface for precision gaming", [2]float64{880, 1050}},
	{"Deskpad v2 Heavy XL", "Cooler Master", 300_000, 700_000, "Large desk mat with micro-woven textured surface and spill-resistant coating", [2]float64{730, 850}},
	{"S XL RGB Desk Mat", "NZXT", 300_000, 650_000, "Large desk mat 900x300mm with RGB ambient lighting around the edge and anti-fray stitching", [2]float64{590, 690}},
}

var usbHubs = []productTemplate{
	{"USB-C Hub 7-in-1", "Anker", 350_000, 850_000, "7-in-1 USB-C hub with 4K HDMI, 100W PD, 5Gbps USB-A and SD/microSD card reader", [2]float64{50, 75}},
	{"Thunderbolt 4 Dock", "Belkin", 2_500_000, 5_000_000, "Thunderbolt 4 dock with 3x Thunderbolt 4, 5x USB-A, 4K dual display and 96W charging", [2]float64{370, 430}},
	{"USB-C 10-in-1 Hub", "ASUS ROG", 650_000, 1_400_000, "Compact USB-C hub with HDMI, DisplayPort, 4x USB, SD, audio and 100W PD charging", [2]float64{80, 110}},
	{"UH-7000C USB-C Hub", "MSI", 450_000, 1_000_000, "USB-C hub with 4K HDMI, 3x USB-A 3.2, USB-C PD 100W and built-in LED power indicator", [2]float64{65, 90}},
	{"HyperDrive Viper 10-in-2", "HyperX", 750_000, 1_600_000, "10-in-2 USB-C hub for dual 4K displays, 3x USB-A, USB-C PD 100W and Ethernet", [2]float64{125, 160}},
	{"U3H-A447", "Logitech", 400_000, 900_000, "4-port USB 3.0 hub with 5Gbps data transfer, individual LED indicators and bus-powered", [2]float64{90, 120}},
	{"Thunderbolt Hub", "Anker", 1_800_000, 3_800_000, "4-port Thunderbolt 4 hub with 40Gbps, 4K display support and 60W power delivery", [2]float64{185, 230}},
	{"Travel Hub G2", "Logitech", 350_000, 750_000, "Compact 4-in-1 USB-C hub with HDMI 4K, 2x USB-A 3.0 and USB-C PD 60W passthrough", [2]float64{55, 75}},
	{"PowerExpand 12-in-1 USB-C", "Anker", 1_200_000, 2_500_000, "12-in-1 USB-C hub with triple display, 4K HDMI, 100W PD, 2x USB-C and Ethernet", [2]float64{200, 250}},
	{"Arc Hub USB-C", "Trust", 250_000, 600_000, "7-in-1 USB-C multiport adapter with HDMI, 2x USB-A, USB-C, SD, microSD and audio", [2]float64{55, 75}},
}

var controllers = []productTemplate{
	{"DualSense Edge", "Sony", 1_500_000, 2_800_000, "PS5 pro wireless controller with swappable stick caps, rear buttons and adaptive triggers", [2]float64{325, 360}},
	{"Xbox Elite Series 2", "Microsoft", 1_800_000, 3_200_000, "Pro gaming controller with adjustable tension thumbsticks, rubberized grip and 40-hour battery", [2]float64{345, 380}},
	{"Wolverine V2 Pro", "Razer", 1_200_000, 2_400_000, "Wireless pro controller with Razer Mecha-Tactile buttons, 6 multi-function buttons and 8-hour battery", [2]float64{280, 320}},
	{"F710 Wireless Gamepad", "Logitech", 400_000, 850_000, "Wireless gamepad with 2.4GHz connection, dual vibration feedback and 40-foot wireless range", [2]float64{260, 300}},
	{"Stratus Duo", "SteelSeries", 750_000, 1_500_000, "Wireless gaming controller for PC and Android with dual wireless modes and 20-hour battery", [2]float64{268, 305}},
	{"ROG Raikiri Pro", "ASUS ROG", 1_000_000, 2_000_000, "Pro gaming controller with 3.5mm audio, customisable stick tension and OLED display", [2]float64{263, 302}},
	{"Nacon Revolution 5 Pro", "Nacon", 1_500_000, 2_800_000, "Pro controller with Hall effect sticks, 4 back buttons and Nacon Cloud configuration app", [2]float64{326, 368}},
	{"Vader 3 Pro", "Flydigi", 850_000, 1_800_000, "Wireless gamepad with Hall effect joysticks, 4 back buttons and gyroscope for PC gaming", [2]float64{255, 295}},
	{"GameSir G7 SE", "GameSir", 450_000, 950_000, "Wired Xbox controller for PC with hall-effect sticks, vibration and Nexus app support", [2]float64{236, 270}},
	{"PDP Afterglow Wave", "PDP", 550_000, 1_100_000, "Wired RGB controller for Xbox and PC with adjustable audio mixer and three-color LED system", [2]float64{244, 280}},
}

// Map category slug to templates
var categoryTemplates = map[string][]productTemplate{
	"keyboard":   keyboards,
	"mouse":      mice,
	"headset":    headsets,
	"monitor":    monitors,
	"webcam":     webcams,
	"speaker":    speakers,
	"microphone": microphones,
	"mouse-pad":  mousePads,
	"usb-hub":    usbHubs,
	"controller": controllers,
}

var switchTypes = []string{"Red", "Blue", "Brown", "Silver", "Yellow", "Green", "Purple"}
var imageSeeds = []string{"photo-1541140532154-b024d705b90a", "photo-1527864550417-7fd91fc51a46", "photo-1505740420928-5e560c06d30e", "photo-1527443224154-c4a573d5d8fa", "photo-1587826080692-f439cd0b70da", "photo-1608043152269-423dbba4e7e1", "photo-1590602847861-f357a9332bbc", "photo-1585771724684-38269d6639fd", "photo-1601784551446-20c9e07cdbdb", "photo-1593118247619-e2d6f056869e"}

func randomPrice(min, max int64) int64 {
	if min >= max {
		return min
	}
	diff := max - min
	// Round to nearest 50000
	raw := min + rng.Int63n(diff)
	return (raw / 50_000) * 50_000
}

func randomStock() int {
	return rng.Intn(500) + 1
}

func randomWeight(r [2]float64) float64 {
	return r[0] + rng.Float64()*(r[1]-r[0])
}

func toSlug(s string) string {
	s = strings.ToLower(s)
	s = strings.NewReplacer(
		" ", "-",
		"(", "",
		")", "",
		".", "",
		"%%", "pct",
		"/", "-",
		"'", "",
		",", "",
		":", "",
	).Replace(s)
	return s
}

func generateSKU(brand, catSlug string, idx int) string {
	b := strings.ToUpper(brand[:min(3, len(brand))])
	c := strings.ToUpper(catSlug[:min(3, len(catSlug))])
	return fmt.Sprintf("%s-%s-%04d", b, c, idx)
}

func min(a, b int) int {
	if a < b {
		return a
	}
	return b
}

func buildProducts(db *gorm.DB) []models.Product {
	type catRow struct {
		ID   uint
		Slug string
	}
	var catRows []catRow
	db.Model(&models.Category{}).Select("id, slug").Scan(&catRows)

	catMap := make(map[string]uint)
	for _, c := range catRows {
		catMap[c.Slug] = c.ID
	}

	var products []models.Product
	skuCounter := 1

	for _, cat := range categories {
		templates := categoryTemplates[cat.slug]
		catID := catMap[cat.slug]
		if catID == 0 {
			log.Printf("Category not found: %s, skipping", cat.slug)
			continue
		}

		// Build 30 products per category (10 templates × 3 variants)
		for i, tmpl := range templates {
			for variant := 1; variant <= 3; variant++ {
				sw := switchTypes[rng.Intn(len(switchTypes))]
				variantSuffix := []string{"Standard", "Pro", "Elite"}[variant-1]
				name := fmt.Sprintf("%s %s", tmpl.namePrefix, variantSuffix)
				if i > 0 && variant == 1 {
					name = tmpl.namePrefix // keep base name for first variant of non-first template
				}

				desc := tmpl.descFmt
				if strings.Contains(desc, "%s") {
					desc = fmt.Sprintf(desc, sw)
				}

				imgIdx := (i*3 + variant - 1) % len(imageSeeds)
				imgURL := fmt.Sprintf("https://images.unsplash.com/%s?w=600&auto=format", imageSeeds[imgIdx])

				slug := toSlug(fmt.Sprintf("%s-%s-%s-%d", tmpl.brand, name, cat.slug, skuCounter))
				sku := generateSKU(tmpl.brand, cat.slug, skuCounter)

				price := randomPrice(tmpl.minPrice, tmpl.maxPrice)

				products = append(products, models.Product{
					CategoryID:  catID,
					Name:        fmt.Sprintf("%s %s", tmpl.brand, name),
					Slug:        slug,
					Description: desc,
					Brand:       tmpl.brand,
					SKU:         sku,
					Price:       price,
					Stock:       randomStock(),
					ImageURL:    imgURL,
					Weight:      randomWeight(tmpl.weightRange),
					IsActive:    true,
				})
				skuCounter++
			}
		}
	}

	return products
}

func main() {
	cfg, err := config.Load()
	if err != nil {
		log.Fatalf("Config error: %v", err)
	}

	db, err := database.NewMySQL(cfg)
	if err != nil {
		log.Fatalf("MySQL connection failed: %v", err)
	}

	// Auto-migrate all tables so the seeder works even before make migrate is run
	if err := db.AutoMigrate(
		&models.Category{},
		&models.User{},
		&models.Product{},
		&models.Cart{},
		&models.CartItem{},
		&models.Order{},
		&models.OrderItem{},
	); err != nil {
		log.Fatalf("AutoMigrate failed: %v", err)
	}
	log.Println("Schema ready")

	// Count existing products
	var existing int64
	db.Model(&models.Product{}).Count(&existing)
	if existing > 0 {
		log.Printf("Found %d existing products. Clearing before re-seeding...", existing)
		db.Exec("SET FOREIGN_KEY_CHECKS = 0")
		db.Exec("TRUNCATE TABLE order_items")
		db.Exec("TRUNCATE TABLE cart_items")
		db.Exec("TRUNCATE TABLE products")
		db.Exec("SET FOREIGN_KEY_CHECKS = 1")
	}

	// Ensure categories exist before building products
	upsertCategories(db)

	products := buildProducts(db)
	log.Printf("Inserting %d products...", len(products))

	batchSize := 50
	for i := 0; i < len(products); i += batchSize {
		end := i + batchSize
		if end > len(products) {
			end = len(products)
		}
		if err := db.Create(products[i:end]).Error; err != nil {
			log.Fatalf("Failed to seed batch %d-%d: %v", i, end, err)
		}
		log.Printf("Inserted products %d-%d", i+1, end)
	}

	log.Printf("Seeding complete! %d products inserted.", len(products))
}
