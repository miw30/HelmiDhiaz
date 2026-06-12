import pygame
import random

# 1. Inisialisasi Game
pygame.init()

# Konfigurasi Layar & Warna
WIDTH, HEIGHT = 600, 600
screen = pygame.display.set_mode((WIDTH, HEIGHT))
pygame.display.set_caption("Memory Card Game - Image Edition")

WHITE = (255, 255, 255)
BLACK = (0, 0, 0)
GRAY = (100, 100, 100)

# Konfigurasi Kartu
ROWS, COLS = 4, 4
CARD_SIZE = 120
MARGIN = 20

# 2. Memuat Gambar
def load_images():
    images = []
    for i in range(1, 9):
        # Memuat gambar dan mengubah ukurannya agar pas di dalam kartu
        img = pygame.image.load(f"img{i}.png") 
        img = pygame.transform.scale(img, (CARD_SIZE - 10, CARD_SIZE - 10))
        images.append(img)
    return images

# Menyiapkan daftar gambar berpasangan (8 gambar x 2 = 16 kartu)
image_list = load_images()
card_images = image_list * 2
random.shuffle(card_images)

# Struktur Data Kartu
cards = []
img_idx = 0
for i in range(ROWS):
    for j in range(COLS):
        rect = pygame.Rect(j * (CARD_SIZE + MARGIN) + MARGIN, 
                           i * (CARD_SIZE + MARGIN) + MARGIN, 
                           CARD_SIZE, CARD_SIZE)
        cards.append({
            'image': card_images[img_idx], 
            'rect': rect, 
            'flipped': False, 
            'matched': False
        })
        img_idx += 1

flipped_cards = []
waiting = False

def draw_cards():
    screen.fill(BLACK)
    for card in cards:
        if card['flipped'] or card['matched']:
            # Gambar latar belakang kartu putih
            pygame.draw.rect(screen, WHITE, card['rect'], border_radius=10)
            # Tampilkan gambar di tengah kartu
            img_rect = card['image'].get_rect(center=card['rect'].center)
            screen.blit(card['image'], img_rect)
        else:
            # Gambar kartu tertutup (Warna Abu-abu)
            pygame.draw.rect(screen, GRAY, card['rect'], border_radius=10)
            # Tambahkan simbol "?" sederhana
            font = pygame.font.SysFont("Arial", 50)
            text = font.render("?", True, WHITE)
            text_rect = text.get_rect(center=card['rect'].center)
            screen.blit(text, text_rect)
    
    pygame.display.flip()

# 3. Main Loop
running = True
while running:
    draw_cards()
    
    for event in pygame.event.get():
        if event.type == pygame.QUIT:
            running = False
        
        if event.type == pygame.MOUSEBUTTONDOWN and not waiting:
            pos = pygame.mouse.get_pos()
            
            for card in cards:
                if card['rect'].collidepoint(pos) and not card['flipped'] and not card['matched']:
                    card['flipped'] = True
                    flipped_cards.append(card)
                    
                    if len(flipped_cards) == 2:
                        draw_cards()
                        
                        card1, card2 = flipped_cards
                        # Cek apakah gambar sama
                        if card1['image'] == card2['image']:
                            card1['matched'] = True
                            card2['matched'] = True
                        else:
                            pygame.time.wait(700)
                            card1['flipped'] = False
                            card2['flipped'] = False
                        
                        flipped_cards = []

    # Cek Kemenangan
    if all(card['matched'] for card in cards):
        print("Luar Biasa! Semua pasangan ditemukan!")
        pygame.time.wait(2000)
        running = False

pygame.quit()