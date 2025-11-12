 document.addEventListener('DOMContentLoaded', () => {
        const htmlElement = document.documentElement;
        const themeToggle = document.getElementById('theme-toggle');
        const themeIcon = document.getElementById('theme-icon');
        const STORAGE_KEY = 'eduTribeTheme';

        // Theme Toggle Functions (Kept for completeness)
        const setTheme = (theme) => {
            htmlElement.setAttribute('data-bs-theme', theme);
            localStorage.setItem(STORAGE_KEY, theme);
            updateIcon(theme);
        };

        const updateIcon = (theme) => {
            if (theme === 'dark') {
                themeIcon.classList.remove('bi-sun');
                themeIcon.classList.add('bi-moon-stars-fill');
            } else {
                themeIcon.classList.remove('bi-moon-stars-fill');
                themeIcon.classList.add('bi-sun');
            }
        };

        // Initialize Theme
        const storedTheme = localStorage.getItem(STORAGE_KEY);
        let initialTheme = 'light';
        if (storedTheme) {
            initialTheme = storedTheme;
        } else if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
            initialTheme = 'dark';
        }
        setTheme(initialTheme);
        themeToggle.addEventListener('click', () => {
            const currentTheme = htmlElement.getAttribute('data-bs-theme');
            const newTheme = currentTheme === 'light' ? 'dark' : 'light';
            setTheme(newTheme);
            
        });

        // --- Like Button Toggle and Persistence Logic ---

        // Function to convert count text (like "1.1k Likes") to a number
        const parseCount = (text) => {
            const numPart = text.split(' ')[0];
            if (numPart.includes('k')) {
                return parseFloat(numPart) * 1000;
            }
            return parseInt(numPart) || 0;
        };

        // Function to format the number back into a user-friendly string
        const formatCount = (count) => {
            if (count >= 1000) {
                return (count / 1000).toFixed(1).replace('.0', '') + 'k Likes';
            }
            return count + ' Likes';
        };


        document.querySelectorAll('.feed-post-custom').forEach((post, index) => {
            // Assign a unique ID and define keys for local storage
            const postId = `post-${index}`;
            post.setAttribute('data-post-id', postId);
            const likedStateKey = `liked_${postId}`;
            const countStateKey = `count_${postId}`; // NEW key for the total count
            
            const likeButton = post.querySelector('.card-footer button:first-child');
            const likeIcon = likeButton.querySelector('i');
            const likeCountDisplay = post.querySelector('.card-body + .px-3 span:first-of-type'); 
            
            if (likeButton && likeCountDisplay) {
                
                // 1. INITIALIZE COUNT PERSISTENCE
                const storedCount = localStorage.getItem(countStateKey);
                
                if (storedCount !== null) {
                    // If a count is stored, use it to overwrite the HTML value
                    likeCountDisplay.textContent = formatCount(parseInt(storedCount));
                } else {
                    // If no count is stored, save the initial HTML value to localStorage
                    localStorage.setItem(countStateKey, parseCount(likeCountDisplay.textContent).toString());
                }

                // 2. INITIALIZE USER-SPECIFIC BUTTON STATE
                let isLiked = localStorage.getItem(likedStateKey) === 'true';

                if (isLiked) {
                    likeIcon.classList.remove('bi-hand-thumbs-up');
                    likeIcon.classList.add('bi-hand-thumbs-up-fill', 'text-primary');
                    likeButton.style.color = 'var(--et-primary-color)';
                }

                // 3. Click handler with Persistence
                likeButton.addEventListener('click', () => {
                    // Get the count that is currently displayed on the screen
                    let currentCount = parseCount(likeCountDisplay.textContent);
                    
                    if (!isLiked) {
                        // Action: LIKE
                        currentCount += 1;
                        isLiked = true;

                        // UI Changes
                        likeIcon.classList.remove('bi-hand-thumbs-up');
                        likeIcon.classList.add('bi-hand-thumbs-up-fill', 'text-primary');
                        likeButton.style.color = 'var(--et-primary-color)';
                    } else {
                        // Action: UNLIKE
                        currentCount = Math.max(0, currentCount - 1); 
                        isLiked = false;
                        
                        // UI Changes
                        likeIcon.classList.remove('bi-hand-thumbs-up-fill', 'text-primary');
                        likeIcon.classList.add('bi-hand-thumbs-up');
                        likeButton.style.color = 'var(--et-text-color)';
                    }
                    
                    // Update the display count
                    likeCountDisplay.textContent = formatCount(currentCount);

                    // SAVE PERSISTENCE
                    // Save the NEW local state for the button
                    localStorage.setItem(likedStateKey, isLiked.toString());
                    // Save the NEW total count so it doesn't reset on refresh
                    localStorage.setItem(countStateKey, currentCount.toString()); 
                });
            }
        });
    });