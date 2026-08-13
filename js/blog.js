// blog.js - Enhanced functionality for blog pages with proper pagination and filtering
document.addEventListener('DOMContentLoaded', function() {
    // Check if we're on a blog listing page or individual blog post
    const isBlogListing = document.querySelector('.blog-listing');
    const isBlogPost = document.querySelector('.blog-post-content');
    
    // Pagination functionality (only for blog listing pages)
    if (isBlogListing) {
        initBlogListingFunctionality();
    }
    
    // Share functionality (for both listing and individual posts)
    initShareFunctionality();
    
    // Newsletter functionality (for both)
    initNewsletterFunctionality();
    
    // Reading progress and TOC (only for individual posts)
    if (isBlogPost) {
        initBlogPostEnhancements();
    }
});

// Blog listing page functionality
function initBlogListingFunctionality() {
    const blogPages = document.querySelectorAll('.blog-page');
    const pageLinks = document.querySelectorAll('.page-link');
    const prevBtn = document.querySelector('.page-link.prev');
    const nextBtn = document.querySelector('.page-link.next');
    let currentPage = 1;
    const totalPages = document.querySelectorAll('.blog-page').length;

    // Filter functionality
    const filterButtons = document.querySelectorAll('.filter-btn');
    let activeFilter = 'all';

    // Initialize pagination
    function initPagination() {
        // Hide all pages except the first one
        blogPages.forEach(page => {
            if (page.dataset.page !== '1') {
                page.style.display = 'none';
            } else {
                page.style.display = 'grid';
            }
        });

        // Add click event listeners to pagination links
        pageLinks.forEach(link => {
            link.addEventListener('click', function(e) {
                e.preventDefault();
                
                if (this.classList.contains('disabled')) return;
                
                if (this.dataset.page === 'prev') {
                    if (currentPage > 1) {
                        goToPage(currentPage - 1);
                    }
                } else if (this.dataset.page === 'next') {
                    if (currentPage < totalPages) {
                        goToPage(currentPage + 1);
                    }
                } else {
                    const pageNum = parseInt(this.dataset.page);
                    goToPage(pageNum);
                }
            });
        });

        // Add click event listeners to filter buttons
        filterButtons.forEach(button => {
            button.addEventListener('click', function() {
                // Remove active class from all buttons
                filterButtons.forEach(btn => btn.classList.remove('active'));
                
                // Add active class to clicked button
                this.classList.add('active');
                
                // Set active filter
                activeFilter = this.dataset.filter;
                
                // Apply filter to all pages
                applyFilterToAllPages(activeFilter);
                
                // Reset to first page when filtering
                goToPage(1);
            });
        });
    }

    // Go to specific page
    function goToPage(pageNum) {
        // Hide current page
        const currentPageElement = document.querySelector(`.blog-page[data-page="${currentPage}"]`);
        if (currentPageElement) {
            currentPageElement.style.display = 'none';
        }
        
        // Remove active class from current page link
        const currentPageLink = document.querySelector(`.page-link[data-page="${currentPage}"]`);
        if (currentPageLink) {
            currentPageLink.classList.remove('active');
        }
        
        // Show new page
        const newPageElement = document.querySelector(`.blog-page[data-page="${pageNum}"]`);
        if (newPageElement) {
            newPageElement.style.display = 'grid';
        }
        
        // Add active class to new page link
        const newPageLink = document.querySelector(`.page-link[data-page="${pageNum}"]`);
        if (newPageLink) {
            newPageLink.classList.add('active');
        }
        
        // Update current page
        currentPage = pageNum;
        
        // Update prev/next button states
        updatePaginationButtons();
        
        // Scroll to top of blog section
        const blogListing = document.querySelector('.blog-listing');
        if (blogListing) {
            blogListing.scrollIntoView({ behavior: 'smooth' });
        }
    }

    // Apply filter to all pages
    function applyFilterToAllPages(filter) {
        blogPages.forEach(page => {
            const posts = page.querySelectorAll('.blog-post');
            
            posts.forEach(post => {
                if (filter === 'all' || post.dataset.category === filter) {
                    post.style.display = 'block';
                    setTimeout(() => {
                        post.style.opacity = '1';
                        post.style.transform = 'translateY(0)';
                    }, 50);
                } else {
                    post.style.opacity = '0';
                    post.style.transform = 'translateY(20px)';
                    setTimeout(() => {
                        post.style.display = 'none';
                    }, 300);
                }
            });
        });
    }

    // Update prev/next button states
    function updatePaginationButtons() {
        if (!prevBtn || !nextBtn) return;
        
        if (currentPage === 1) {
            prevBtn.classList.add('disabled');
        } else {
            prevBtn.classList.remove('disabled');
        }
        
        if (currentPage === totalPages) {
            nextBtn.classList.add('disabled');
        } else {
            nextBtn.classList.remove('disabled');
        }
    }

    // Check for URL parameters to filter blog posts
    const urlParams = new URLSearchParams(window.location.search);
    const category = urlParams.get('category');
    if (category) {
        const categoryButton = document.querySelector(`.filter-btn[data-filter="${category}"]`);
        if (categoryButton) {
            categoryButton.click();
        }
    }

    // Initialize pagination
    initPagination();
    updatePaginationButtons();
}

// Share functionality for all blog pages
function initShareFunctionality() {
    const shareButtons = document.querySelectorAll('.share-buttons a');
    
    shareButtons.forEach(button => {
        button.addEventListener('click', function(e) {
            e.preventDefault();
            
            // Get the current page URL and title
            const pageUrl = encodeURIComponent(window.location.href);
            const pageTitle = encodeURIComponent(document.title);
            
            let shareUrl;
            
            // Determine which platform to share to
            if (this.classList.contains('fa-facebook-f') || this.getAttribute('aria-label').toLowerCase().includes('facebook')) {
                shareUrl = `https://www.facebook.com/sharer/sharer.php?u=${pageUrl}`;
            } 
            else if (this.classList.contains('fa-twitter') || this.getAttribute('aria-label').toLowerCase().includes('twitter')) {
                shareUrl = `https://twitter.com/intent/tweet?url=${pageUrl}&text=${pageTitle}`;
            } 
            else if (this.classList.contains('fa-linkedin-in') || this.getAttribute('aria-label').toLowerCase().includes('linkedin')) {
                shareUrl = `https://www.linkedin.com/sharing/share-offsite/?url=${pageUrl}`;
            } 
            else if (this.classList.contains('fa-whatsapp') || this.getAttribute('aria-label').toLowerCase().includes('whatsapp')) {
                shareUrl = `https://wa.me/?text=${pageTitle}%20${pageUrl}`;
            }
            
            // Open share window
            if (shareUrl) {
                window.open(shareUrl, '_blank', 'width=600,height=400');
            }
        });
    });
}

// Newsletter functionality
function initNewsletterFunctionality() {
    const newsletterForm = document.querySelector('.newsletter-form');
    if (newsletterForm) {
        newsletterForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const emailInput = this.querySelector('input[type="email"]');
            const email = emailInput.value.trim();
            
            if (email && isValidEmail(email)) {
                // Show success message
                showNotification('Thank you for subscribing to our newsletter!', 'success');
                emailInput.value = '';
                
                // Here you would typically send the email to a server
                // sendNewsletterSubscription(email);
            } else {
                showNotification('Please enter a valid email address.', 'error');
            }
        });
    }
}

// Blog post enhancements (TOC, reading time, etc.)
function initBlogPostEnhancements() {
    // Reading progress indicator
    const readingProgress = document.createElement('div');
    readingProgress.className = 'reading-progress';
    document.body.appendChild(readingProgress);
    
    window.addEventListener('scroll', () => {
        const windowHeight = window.innerHeight;
        const documentHeight = document.documentElement.scrollHeight;
        const scrollTop = window.pageYOffset;
        const scrollPercent = (scrollTop / (documentHeight - windowHeight)) * 100;
        
        readingProgress.style.width = `${scrollPercent}%`;
    });

    // Table of contents generation for long articles
    const generateTOC = () => {
        const headings = document.querySelectorAll('.content h2, .content h3');
        if (headings.length > 3) {
            const toc = document.createElement('div');
            toc.className = 'table-of-contents';
            toc.innerHTML = '<h3>Table of Contents</h3><ul></ul>';
            
            headings.forEach(heading => {
                if (heading.id) {
                    const li = document.createElement('li');
                    const a = document.createElement('a');
                    a.href = `#${heading.id}`;
                    a.textContent = heading.textContent;
                    a.className = heading.tagName.toLowerCase();
                    li.appendChild(a);
                    toc.querySelector('ul').appendChild(li);
                }
            });
            
            const contentElement = document.querySelector('.content');
            if (contentElement) {
                contentElement.insertBefore(toc, contentElement.firstChild);
            }
        }
    };

    // Add IDs to headings for TOC
    document.querySelectorAll('.content h2, .content h3').forEach(heading => {
        if (!heading.id) {
            heading.id = heading.textContent.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
        }
    });

    generateTOC();

    // Estimated reading time calculation
    const calculateReadingTime = () => {
        const contentElement = document.querySelector('.content');
        if (contentElement) {
            const articleText = contentElement.textContent;
            const wordCount = articleText.split(/\s+/).length;
            const readingTime = Math.ceil(wordCount / 200); // 200 words per minute
            
            const readingTimeElement = document.createElement('div');
            readingTimeElement.className = 'reading-time';
            readingTimeElement.innerHTML = `<i class="fas fa-clock"></i> Estimated reading time: ${readingTime} minute${readingTime !== 1 ? 's' : ''}`;
            
            const blogMeta = document.querySelector('.blog-meta');
            if (blogMeta) {
                blogMeta.appendChild(readingTimeElement);
            }
        }
    };

    calculateReadingTime();
}

// Helper functions
function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

function showNotification(message, type) {
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.textContent = message;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.classList.add('show');
    }, 100);
    
    setTimeout(() => {
        notification.classList.remove('show');
        setTimeout(() => {
            document.body.removeChild(notification);
        }, 300);
    }, 3000);
}