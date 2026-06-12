import pygame
import random
import time

# 1. Inisialisasi Game
pygame.init()

# Konfigurasi Layar & Warna
WIDTH, HEIGHT = 600, 600
FPS = 60
WHITE = (255, 255, 255)
BLACK = (0, 0, 0)
GRAY = (150, 150, 150)
BLUE = (50, 150, 255)

screen = pygame.display.set_mode((WIDTH, HEIGHT))
pygame.display.set_caption("Memory Card Game")

# Konfigurasi Kartu
ROWS, COLS = 4, 4  # Total 16 kartu (8 pasang)
CARD_SIZE = 120
MARGIN = 20

# Membuat simbol untuk kartu (Angka 1-8)
symbols = list(range(1, (ROWS * COLS // 2) + 1)) * 2
random.shuffle(symbols)

# Struktur Data Kartu
# Setiap kartu: [simbol, terbalik?, ketemu?]
cards = []
for i in range(ROWS):
    for j in range(COLS):
        symbol = symbols.pop()
        rect = pygame.Rect(j * (CARD_SIZE + MARGIN) + MARGIN, 
                           i * (CARD_SIZE + MARGIN) + MARGIN, 
                           CARD_SIZE, CARD_SIZE)
        cards.append({'symbol': symbol, 'rect': rect, 'flipped': False, 'matched': False})

flipped_cards = []
waiting = False

def draw_cards():
    screen.fill(BLACK)
    for card in cards:
        if card['flipped'] or card['matched']:
            # Gambar kartu terbuka (Warna Biru dengan Angka)
            pygame.draw.rect(screen, BLUE, card['rect'])
            font = pygame.font.SysFont("Arial", 40, bold=True)
            text = font.render(str(card['symbol']), True, WHITE)
            text_rect = text.get_rect(center=card['rect'].center)
            screen.blit(text, text_rect)
        else:
            # Gambar kartu tertutup (Warna Abu-abu)
            pygame.draw.rect(screen, GRAY, card['rect'])
    
    pygame.display.flip()

# 2. Main Loop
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
                    
                    # Jika sudah ada 2 kartu yang terbuka
                    if len(flipped_cards) == 2:
                        draw_cards() # Update layar sebentar
                        
                        card1, card2 = flipped_cards
                        if card1['symbol'] == card2['symbol']:
                            card1['matched'] = True
                            card2['matched'] = True
                        else:
                            # Tunggu sebentar agar pemain bisa melihat kartu
                            pygame.time.wait(700)
                            card1['flipped'] = False
                            card2['flipped'] = False
                        
                        flipped_cards = []

    # Cek Kemenangan
    if all(card['matched'] for card in cards):
        print("Selamat! Anda Menang!")
        pygame.time.wait(2000)
        running = False

pygame.quit()