// Encurtador de URLs com Senha - JavaScript Simplificado
class URLShortener {
    constructor() {
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.validateForm();
    }

    setupEventListeners() {
        const form = document.getElementById('configForm');
        const inputs = form.querySelectorAll('input');
        
        inputs.forEach(input => {
            input.addEventListener('input', () => this.validateForm());
            input.addEventListener('blur', () => this.validateForm());
        });
        
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            this.generateShortUrl();
        });
    }

    generateShortUrl() {
        const form = document.getElementById('configForm');
        const formData = new FormData(form);
        
        const originalUrl = formData.get('originalUrl');
        const pageTitle = formData.get('pageTitle') || 'Link Protegido';
        const password = formData.get('password');
        
        if (!originalUrl || !password) {
            this.showError('Por favor, preencha a URL original e a senha!');
            return;
        }
        
        if (!this.isValidUrl(originalUrl)) {
            this.showError('Por favor, insira uma URL válida! Exemplo: https://exemplo.com');
            return;
        }
        
        const shortUrl = this.createShortUrl(originalUrl, pageTitle, password);
        this.showResult(shortUrl);
    }

    isValidUrl(url) {
        try {
            new URL(url);
            return /^https?:\/\/.+/.test(url);
        } catch (e) {
            return false;
        }
    }

    createShortUrl(originalUrl, pageTitle, password) {
        const params = new URLSearchParams({
            title: pageTitle,
            redirect: originalUrl,
            password: password
        });
        
        const baseUrl = window.location.origin + window.location.pathname.replace('index.html', '');
        return `${baseUrl}redirect.html?${params.toString()}`;
    }

    showResult(shortUrl) {
        const resultSection = document.getElementById('result');
        const generatedUrlInput = document.getElementById('generatedUrl');
        const previewLink = document.getElementById('previewLink');
        
        generatedUrlInput.value = shortUrl;
        previewLink.href = shortUrl;
        
        resultSection.style.display = 'block';
        resultSection.scrollIntoView({ behavior: 'smooth' });
    }

    validateForm() {
        const form = document.getElementById('configForm');
        const inputs = form.querySelectorAll('input[required]');
        const submitButton = form.querySelector('button[type="submit"]');
        
        let allValid = true;
        
        inputs.forEach(input => {
            if (!input.value.trim()) {
                allValid = false;
            }
        });
        
        const urlInput = document.getElementById('originalUrl');
        if (urlInput.value && !this.isValidUrl(urlInput.value)) {
            allValid = false;
        }
        
        submitButton.disabled = !allValid;
        submitButton.style.opacity = allValid ? '1' : '0.6';
    }

    showError(message) {
        const existingError = document.querySelector('.error-message');
        if (existingError) {
            existingError.remove();
        }
        
        const errorDiv = document.createElement('div');
        errorDiv.className = 'error-message';
        errorDiv.textContent = message;
        
        const form = document.getElementById('configForm');
        form.appendChild(errorDiv);
        
        setTimeout(() => {
            errorDiv.remove();
        }, 5000);
    }

    copyToClipboard() {
        const urlInput = document.getElementById('generatedUrl');
        
        urlInput.select();
        urlInput.setSelectionRange(0, 99999);
        
        try {
            document.execCommand('copy');
            this.showCopySuccess();
        } catch (err) {
            navigator.clipboard.writeText(urlInput.value).then(() => {
                this.showCopySuccess();
            }).catch(() => {
                this.showError('Não foi possível copiar automaticamente. Selecione o texto e pressione Ctrl+C');
            });
        }
    }

    showCopySuccess() {
        const copyButton = document.querySelector('.btn-copy');
        const originalText = copyButton.textContent;
        
        copyButton.textContent = '✅ Copiado!';
        copyButton.style.background = 'var(--success)';
        
        setTimeout(() => {
            copyButton.textContent = originalText;
            copyButton.style.background = 'var(--accent-blue)';
        }, 2000);
    }
}

// Classe para página de redirecionamento
class RedirectPage {
    constructor() {
        this.init();
    }

    init() {
        this.setupPage();
        this.setupEventListeners();
    }

    setupPage() {
        const title = this.getUrlParameter('title');
        const redirectLink = this.getUrlParameter('redirect');
        const correctPassword = this.getUrlParameter('password');

        if (title) {
            document.getElementById('pageTitle').textContent = title;
            document.getElementById('loginTitle').textContent = title;
        }

        window.redirectLink = redirectLink;
        window.correctPassword = correctPassword;
    }

    setupEventListeners() {
        document.getElementById('loginForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.validatePassword();
        });
    }

    getUrlParameter(name) {
        const urlParams = new URLSearchParams(window.location.search);
        return urlParams.get(name);
    }

    validatePassword() {
        const passwordInput = document.getElementById('passwordInput');
        const errorMessage = document.getElementById('errorMessage');
        const successMessage = document.getElementById('successMessage');
        const loginForm = document.getElementById('loginForm');

        const enteredPassword = passwordInput.value;
        const correctPassword = window.correctPassword;

        if (enteredPassword === correctPassword) {
            loginForm.style.display = 'none';
            successMessage.style.display = 'block';
            errorMessage.style.display = 'none';
            
            setTimeout(() => {
                if (window.redirectLink) {
                    window.location.href = window.redirectLink;
                } else {
                    alert('Link de redirecionamento não configurado!');
                }
            }, 2000);
        } else {
            errorMessage.textContent = '❌ Senha incorreta! Tente novamente.';
            errorMessage.style.display = 'block';
            passwordInput.value = '';
            passwordInput.focus();
        }
    }
}

// Inicializar aplicação
document.addEventListener('DOMContentLoaded', function() {
    if (document.getElementById('configForm')) {
        window.urlShortener = new URLShortener();
    } else if (document.getElementById('loginForm')) {
        window.redirectPage = new RedirectPage();
    }
});

// Funções globais
function copyToClipboard() {
    if (window.urlShortener) {
        window.urlShortener.copyToClipboard();
    }
}
