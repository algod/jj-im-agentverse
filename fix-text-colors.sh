#!/bin/bash

# Fix text colors for light backgrounds in workflow components
# This script updates text colors to ensure proper contrast

echo "Fixing text colors in workflow components..."

# Function to fix text colors in a file
fix_file() {
    local file=$1
    echo "Processing $file..."
    
    # Create a temporary file
    temp_file="${file}.tmp"
    
    # Read the file and process line by line
    awk '
    BEGIN { in_offwhite = 0; brace_count = 0 }
    
    # Detect start of offWhite background div
    /backgroundColor.*zsColors\.neutral\.offWhite/ {
        in_offwhite = 1
        brace_count = 0
        print $0
        next
    }
    
    # Track braces when inside offWhite section
    in_offwhite == 1 {
        # Count opening braces
        brace_count += gsub(/{/, "{")
        # Count closing braces  
        brace_count -= gsub(/}/, "}")
        
        # Replace light colors with dark colors for text on light backgrounds
        gsub(/color: '\''#E5E7EB'\''/, "color: '\''#1F2937'\''")
        gsub(/color: '\''#9CA3AF'\''/, "color: '\''#6B7280'\''")
        gsub(/color: '\''#FFFFFF'\''/, "color: '\''#1F2937'\''")
        gsub(/color: zsColors\.neutral\.gray/, "color: '\''#6B7280'\''")
        gsub(/color: zsColors\.neutral\.darkGray/, "color: '\''#1F2937'\''")
        
        print $0
        
        # Exit offWhite section when braces are balanced
        if (brace_count <= 0) {
            in_offwhite = 0
        }
        next
    }
    
    # Print other lines as-is
    { print $0 }
    ' "$file" > "$temp_file"
    
    # Replace original file
    mv "$temp_file" "$file"
}

# Fix all workflow component files
for file in components/agents/workflows/*.tsx; do
    if grep -q "backgroundColor.*zsColors\.neutral\.offWhite" "$file"; then
        fix_file "$file"
    fi
done

echo "Text color fixes complete!"