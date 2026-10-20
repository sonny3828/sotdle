import os
from PIL import Image

def process_all_images():
    images_dir = 'images'
    
    total_before = 0
    total_png_after = 0
    total_webp_after = 0
    processed_count = 0
    
    files_to_process = []
    for root, dirs, files in os.walk(images_dir):
        for f in files:
            if f.lower().endswith('.png'):
                files_to_process.append(os.path.join(root, f))
                
    print(f"Trouvé {len(files_to_process)} images PNG à optimiser...\n")
    
    for filepath in files_to_process:
        orig_sz = os.path.getsize(filepath)
        total_before += orig_sz
        
        try:
            with Image.open(filepath) as im:
                # Préserver le canal alpha pour la transparence sans fond
                if im.mode != 'RGBA':
                    im = im.convert('RGBA')
                    
                # Redimensionner si dépasse 600px (idéal Retina pour le web)
                w, h = im.size
                if max(w, h) > 600:
                    im.thumbnail((600, 600), Image.Resampling.LANCZOS)
                
                # 1. Sauvegarder le PNG optimisé sur place
                im.save(filepath, format='PNG', optimize=True)
                new_png_sz = os.path.getsize(filepath)
                total_png_after += new_png_sz
                
                # 2. Sauvegarder également une version WebP haute qualité
                webp_path = os.path.splitext(filepath)[0] + '.webp'
                im.save(webp_path, format='WEBP', quality=90, method=4)
                new_webp_sz = os.path.getsize(webp_path)
                total_webp_after += new_webp_sz
                
                processed_count += 1
                ratio_png = (1 - new_png_sz / orig_sz) * 100
                ratio_webp = (1 - new_webp_sz / orig_sz) * 100
                
                print(f"[{processed_count}/{len(files_to_process)}] {os.path.basename(filepath)} :")
                print(f"    PNG  : {orig_sz/1024:.1f} Ko -> {new_png_sz/1024:.1f} Ko ({ratio_png:+.1f}%)")
                print(f"    WebP : {new_webp_sz/1024:.1f} Ko ({ratio_webp:+.1f}% de gain)")
                
        except Exception as e:
            print(f"Erreur sur {filepath}: {e}")
            total_png_after += orig_sz
            
    print("\n" + "="*50)
    print("BILAN DE L'OPTIMISATION DES IMAGES :")
    print(f"Nombre d'images traitées : {processed_count}")
    print(f"Poids initial (PNGs d'origine)   : {total_before / (1024*1024):.2f} Mo")
    print(f"Poids optimisé (PNGs redimensionnés) : {total_png_after / (1024*1024):.2f} Mo (-{100*(1 - total_png_after/total_before):.1f}%)")
    print(f"Poids ultra-léger (WebP)         : {total_webp_after / (1024*1024):.2f} Mo (-{100*(1 - total_webp_after/total_before):.1f}%)")
    print("="*50)

if __name__ == '__main__':
    process_all_images()
