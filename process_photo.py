from PIL import Image, ImageEnhance
import sys

def process_image(input_path, output_path):
    img = Image.open(input_path)
    width, height = img.size
    
    # Target 4:5 aspect ratio
    target_ratio = 4/5
    
    # The person is roughly centered around x=950 (based on 1731 width)
    # The light switch is on the left.
    # We want to crop a vertical slice that focuses on the person.
    
    # Calculate crop
    new_height = height
    new_width = int(new_height * target_ratio) # 909 * 0.8 = 727
    
    # Let's shift the center a bit to the right to avoid the light switch and include the person well.
    # Person's head is roughly at x=950.
    center_x = 980 
    left = center_x - (new_width // 2)
    right = left + new_width
    
    # Ensure within bounds
    if left < 0:
        left = 0
        right = new_width
    if right > width:
        right = width
        left = right - new_width
        
    img_cropped = img.crop((left, 0, right, height))
    
    # Enhancements for "Authority"
    # 1. Contrast
    enhancer = ImageEnhance.Contrast(img_cropped)
    img_enhanced = enhancer.enhance(1.15)
    
    # 2. Sharpness
    enhancer = ImageEnhance.Sharpness(img_enhanced)
    img_enhanced = enhancer.enhance(1.2)
    
    # 3. Color (slightly less saturation for a more professional/sober look, or just keep it)
    enhancer = ImageEnhance.Color(img_enhanced)
    img_enhanced = enhancer.enhance(0.95)
    
    img_enhanced.save(output_path, "PNG")

if __name__ == "__main__":
    process_image("/mnt/user-uploads/file_00000000aca0720ea797faddfcf342b4.png", "/tmp/founder_processed.png")
