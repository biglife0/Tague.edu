        // État de l'application
        let currentUser = null;
        let selectedPaymentMethod = null;
        let generatedOtp = null;
        let users = JSON.parse(localStorage.getItem('tc_users')) || [];
        let transactions = JSON.parse(localStorage.getItem('tc_transactions')) || [];
        let userCourses = JSON.parse(localStorage.getItem('tc_user_courses')) || {};
        let currentSearchResults = [];

        // Admin credentials
        const ADMIN_USERNAME = 'TaGue';
        const ADMIN_PASSWORD = '27@juin@2023';

        // Base de données de cours YouTube simulée (comme Cursa)
        const youtubeDatabase = [
            {
                id: 'python1',
                title: 'Python pour Débutants - Cours Complet 2024',
                channel: 'Programming with Mosh',
                duration: '6:30:00',
                views: '15M',
                thumbnail: '🐍',
                category: 'Programmation',
                quality: 98,
                videoId: '_uQrJ0TkZlc',
                description: 'Apprenez Python de zéro avec ce cours complet couvrant les bases jusqu\'aux concepts avancés.'
            },

            {
                id: 'marketing1',
                title: 'Marketing Digital Complet - Stratégies 2024',
                channel: 'HubSpot Marketing',
                duration: '4:15:00',
                views: '2.5M',
                thumbnail: '📱',
                category: 'Marketing',
                quality: 95,
                videoId: 'bDJKce6-PIg',
                description: 'Maîtrisez le marketing digital: SEO, réseaux sociaux, email marketing et analytics.'
            },
            {
                id: 'design1',
                title: 'Photoshop pour Débutants - Guide Complet',
                channel: 'Envato Tuts+',
                duration: '3:45:00',

                views: '3M',
                thumbnail: '🎨',
                category: 'Design',
                quality: 92,
                videoId: 'IyR_uYsRdPs',
                description: 'Apprenez à utiliser Photoshop comme un pro, des bases à la retouche avancée.'
            },
            {
                id: 'web1',
                title: 'Développement Web Full Stack 2024',
                channel: 'freeCodeCamp',
                duration: '12:00:00',
                views: '8M',
                thumbnail: '💻',
                category: 'Développement Web',
                quality: 99,
                videoId: 'nu_pCVPKzTk',
                description: 'Devenez développeur web full stack: HTML, CSS, JavaScript, Node.js et plus.'
            },
            {
                id: 'data1',
                title: 'Data Science et Machine Learning - Cours Complet',
                channel: 'Stanford Online',
                duration: '15:00:00',
                views: '5M',
                thumbnail: '📊',
                category: 'Data Science',
                quality: 97,
                videoId: 'jGwO_UgTS7I',
                description: 'Introduction complète à la data science et au machine learning avec Python.'
            },
            {
                id: 'english1',
                title: 'Anglais Courant en 3 Mois - Méthode Naturelle',
                channel: 'English with Lucy',
                duration: '2:30:00',
                views: '10M',
                thumbnail: '🌍',
                category: 'Langues',
                quality: 94,
                videoId: 'dQw4w9WgXcQ',
                description: 'Apprenez l\'anglais naturellement avec des techniques éprouvées.'
            },
            {
                id: 'react1',
                title: 'React.js - Le Cours Ultime 2024',
                channel: 'Traversy Media',
                duration: '8:00:00',
                views: '4M',
                thumbnail: '⚛️',
                category: 'Programmation',

                quality: 96,
                videoId: 'w7ejDZ8SWv8',
                description: 'Maîtrisez React.js et créez des applications web modernes.'
            },
            {
                id: 'finance1',
                title: 'Finance Personnelle et Investissement pour Débutants',
                channel: 'The Plain Bagel',
                duration: '5:00:00',
                views: '1.5M',
                thumbnail: '💰',
                category: 'Finance',
                quality: 93,
                videoId: '8Yf1tN1X6j0',
                description: 'Apprenez à gérer votre argent et investir intelligemment.'
            }
        ];

        // Initialisation
        document.addEventListener('DOMContentLoaded', () => {
            checkAuth();
        });

        // Navigation
        function showSection(sectionId) {
            document.querySelectorAll('.section').forEach(section => {
                section.classList.add('hidden');
            });
            
            const targetSection = document.getElementById(sectionId);
            if (targetSection) {
                targetSection.classList.remove('hidden');
                window.scrollTo(0, 0);

            }

            updateNavigation();
        }

        function updateNavigation() {
            const loginBtn = document.getElementById('loginBtn');
            const logoutBtn = document.getElementById('logoutBtn');
            
            if (currentUser) {
                loginBtn.classList.add('hidden');
                logoutBtn.classList.remove('hidden');
            } else {
                loginBtn.classList.remove('hidden');
                logoutBtn.classList.add('hidden');
            }
        }


        // AI Search Functions (Similaire à Cursa)
        async function performAISearch() {
            const query = document.getElementById('aiSearchInput').value.trim();
            if (!query) {
                showToast('Veuillez entrer ce que vous voulez apprendre', 'error');
                return;
            }

            // Afficher l'animation de traitement IA
            document.getElementById('aiProcessing').classList.remove('hidden');
            document.getElementById('aiResults').classList.add('hidden');

            
            // Simuler les étapes de l'IA
            await simulateAIProcessing();
            
            // Rechercher et filtrer les cours
            const results = searchCoursesAI(query);
            displayAIResults(results, query);
            
            document.getElementById('aiProcessing').classList.add('hidden');
            document.getElementById('aiResults').classList.remove('hidden');
            
            // Scroll vers les résultats
            document.getElementById('aiResults').scrollIntoView({ behavior: 'smooth' });
        }


        function quickSearch(topic) {
            document.getElementById('aiSearchInput').value = topic;
            performAISearch();
        }

        async function simulateAIProcessing() {
            const steps = ['step1', 'step2', 'step3', 'step4'];
            for (let step of steps) {
                await new Promise(r => setTimeout(r, 800));
                document.querySelectorAll('.ai-step').forEach(s => s.classList.remove('active'));
                document.getElementById(step).classList.add('active');

            }
            await new Promise(r => setTimeout(r, 500));
        }

        function searchCoursesAI(query) {
            // Algorithme de recherche IA simulé
            const keywords = query.toLowerCase().split(' ');
            
            // Scorer chaque cours selon la pertinence
            const scoredCourses = youtubeDatabase.map(course => {
                let score = 0;
                const courseText = (course.title + ' ' + course.category + ' ' + course.description).toLowerCase();
                
                keywords.forEach(keyword => {
                    if (courseText.includes(keyword)) score += 10;
                    if (course.title.toLowerCase().includes(keyword)) score += 20;
                    if (course.category.toLowerCase().includes(keyword)) score += 15;
                });
                
                // Bonus pour la qualité
                score += (course.quality / 10);
                
                return { ...course, relevanceScore: score };
            });
            
            // Filtrer les résultats pertinents et trier par score
            return scoredCourses
                .filter(c => c.relevanceScore > 5)

                .sort((a, b) => b.relevanceScore - a.relevanceScore)
                .slice(0, 6); // Top 6 résultats
        }

        function displayAIResults(results, query) {
            const grid = document.getElementById('aiResultsGrid');
            document.getElementById('searchQuery').textContent = `"${query}"`;
            
            if (results.length === 0) {
                grid.innerHTML = '<p style="text-align: center; color: #6b7280; grid-column: 1/-1;">Aucun cours trouvé. Essayez avec d\'autres mots-clés.</p>';
                return;
            }
            

            grid.innerHTML = results.map(course => `
                <div class="course-card" onclick="openVideo('${course.id}')">
                    <div class="course-image">
                        <div class="ai-recommended">IA Top Pick</div>
                        <div class="youtube-badge">YouTube</div>
                        <div style="font-size: 4rem;">${course.thumbnail}</div>
                    </div>
                    <div class="course-info">
                        <div class="course-channel">${course.channel}</div>
                        <h3>${course.title}</h3>
                        <div class="course-meta">
                            <span>⏱️ ${course.duration}</span>
                            <span>👁️ ${course.views}</span>

                        </div>
                        <div class="quality-score">
                            <span>⭐</span>
                            <span>Score IA: ${course.quality}%</span>
                        </div>
                        <p style="font-size: 0.875rem; color: #6b7280; margin-top: 0.5rem; line-height: 1.4;">
                            ${course.description.substring(0, 100)}...
                        </p>
                        <button class="btn btn-ai" style="width: 100%; margin-top: 1rem; padding: 0.5rem;">
                            Commencer ce cours
                        </button>
                    </div>
                </div>
            `).join('');
            

            currentSearchResults = results;
        }

        function openVideo(courseId) {
            if (!currentUser) {
                showToast('Veuillez vous connecter pour accéder aux cours', 'error');
                showSection('login');
                return;
            }
            
            if (!currentUser.isPaid) {
                showToast('Abonnement requis. Veuillez souscrire à l\'abonnement mensuel.', 'error');
                showSection('payment');
                return;
            }
            
            const course = youtubeDatabase.find(c => c.id === courseId) || currentSearchResults.find(c => c.id === courseId);
            if (!course) return;
            
            // Sauvegarder dans les cours de l'utilisateur
            if (!userCourses[currentUser.id]) userCourses[currentUser.id] = [];
            if (!userCourses[currentUser.id].find(c => c.id === courseId)) {
                userCourses[currentUser.id].push({ ...course, progress: 0, addedAt: new Date().toISOString() });
                localStorage.setItem('tc_user_courses', JSON.stringify(userCourses));
            }
            
            // Afficher le modal vidéo

            document.getElementById('videoTitle').textContent = course.title;
            document.getElementById('videoDescription').textContent = course.description;
            document.getElementById('videoChannel').textContent = `📺 ${course.channel}`;
            document.getElementById('videoDuration').textContent = `⏱️ ${course.duration}`;
            document.getElementById('videoViews').textContent = `👁️ ${course.views} vues`;
            
            document.getElementById('videoContainer').innerHTML = `
                <iframe src="https://www.youtube.com/embed/${course.videoId}?autoplay=1" 
                        allowfullscreen>
                </iframe>
            `;
            
            document.getElementById('videoModal').classList.remove('hidden');
        }

        function closeVideoModal(e) {
            if (!e || e.target.id === 'videoModal') {
                document.getElementById('videoModal').classList.add('hidden');
                document.getElementById('videoContainer').innerHTML = '';
            }
        }

        // Authentification
        function handleLogin(e) {
            e.preventDefault();
            const email = document.getElementById('loginEmail').value;
            const password = document.getElementById('loginPassword').value;

            if (email === ADMIN_USERNAME && password === ADMIN_PASSWORD) {
                currentUser = {
                    id: 'admin',
                    name: 'TaGue',
                    email: ADMIN_USERNAME,
                    role: 'admin',
                    isPaid: true
                };
                saveSession();
                showToast('Connexion administrateur réussie', 'success');
                showSection('admin');
                updateAdminStats();
                return;
            }

            const user = users.find(u => (u.email === email || u.phone === email) && u.password === password);
            
            if (user) {
                currentUser = user;
                saveSession();
                showToast('Connexion réussie !', 'success');
                
                if (user.isPaid) {
                    showSection('dashboard');
                    updateDashboard();
                } else {
                    showSection('payment');

                }
            } else {
                showToast('Identifiants incorrects', 'error');
            }
        }

        function handleRegister(e) {
            e.preventDefault();
            const name = document.getElementById('regName').value;
            const email = document.getElementById('regEmail').value;
            const phone = document.getElementById('regPhone').value;
            const password = document.getElementById('regPassword').value;

            const confirmPassword = document.getElementById('regConfirmPassword').value;

            if (password !== confirmPassword) {
                document.getElementById('passwordMatchError').style.display = 'block';
                return;
            }

            if (users.find(u => u.email === email)) {
                showToast('Cet email est déjà utilisé', 'error');
                return;
            }

            const newUser = {
                id: Date.now().toString(),
                name,

                email,
                phone,
                password,
                role: 'user',
                isPaid: false,
                createdAt: new Date().toISOString(),
                subscriptionType: 'monthly',
                price: 250
            };

            users.push(newUser);
            localStorage.setItem('tc_users', JSON.stringify(users));
            
            currentUser = newUser;
            saveSession();
            
            showToast('Compte créé avec succès !', 'success');
            showSection('payment');

        }

        function logout() {
            currentUser = null;
            localStorage.removeItem('tc_currentUser');
            showToast('Déconnexion réussie', 'success');
            showSection('home');
            updateNavigation();
        }

        function saveSession() {
            localStorage.setItem('tc_currentUser', JSON.stringify(currentUser));
        }

        function checkAuth() {
            const saved = localStorage.getItem('tc_currentUser');

            if (saved) {
                currentUser = JSON.parse(saved);
                updateNavigation();
            }
        }

        // Paiement - MODIFIÉ: 250 Gourdes
        function selectPayment(method) {
            selectedPaymentMethod = method;
            document.querySelectorAll('.payment-option').forEach(opt => opt.classList.remove('selected'));
            document.getElementById(method + 'Option').classList.add('selected');
            document.getElementById('paymentDetails').classList.remove('hidden');
        }

        function verifyPayment() {

            const transactionId = document.getElementById('transactionId').value;
            
            if (!transactionId || transactionId.length < 5) {
                showToast('Veuillez entrer un ID de transaction valide', 'error');
                return;
            }

            generatedOtp = Math.floor(100000 + Math.random() * 900000).toString();
            
            const transaction = {
                id: Date.now().toString(),
                userId: currentUser.id,
                userName: currentUser.name,
                amount: 250, // MODIFIÉ: 250 Gourdes
                method: selectedPaymentMethod,

                transactionId: transactionId,
                status: 'pending',
                otp: generatedOtp,
                type: 'monthly_subscription',
                createdAt: new Date().toISOString()
            };
            
            transactions.push(transaction);
            localStorage.setItem('tc_transactions', JSON.stringify(transactions));
            
            document.getElementById('generatedOtp').textContent = generatedOtp;
            showSection('otp');
            
            showToast('Code de vérification envoyé !', 'success');
        }


        // OTP
        function moveToNext(input, index) {
            if (input.value.length === 1) {
                const inputs = document.querySelectorAll('.otp-digit');
                if (index < inputs.length - 1) {
                    inputs[index + 1].focus();
                }
            }
        }

        function verifyOtp() {
            const inputs = document.querySelectorAll('.otp-digit');
            let enteredOtp = '';
            inputs.forEach(input => enteredOtp += input.value);

            if (enteredOtp === generatedOtp) {
                const userIndex = users.findIndex(u => u.id === currentUser.id);
                if (userIndex !== -1) {
                    users[userIndex].isPaid = true;
                    users[userIndex].subscriptionDate = new Date().toISOString();
                    localStorage.setItem('tc_users', JSON.stringify(users));
                    currentUser.isPaid = true;
                    saveSession();
                }

                const transaction = transactions.find(t => t.otp === generatedOtp);
                if (transaction) {
                    transaction.status = 'completed';
                    transaction.verifiedAt = new Date().toISOString();

                    localStorage.setItem('tc_transactions', JSON.stringify(transactions));
                }

                showToast('Paiement confirmé ! Bienvenue dans votre abonnement Premium AI.', 'success');
                showSection('dashboard');
                updateDashboard();
            } else {
                showToast('Code incorrect. Veuillez réessayer.', 'error');
            }
        }

        function resendOtp() {
            generatedOtp = Math.floor(100000 + Math.random() * 900000).toString();
            document.getElementById('generatedOtp').textContent = generatedOtp;
            showToast('Nouveau code envoyé !', 'success');
        }

        // Dashboard
        function updateDashboard() {
            if (!currentUser) return;
            
            document.getElementById('userNameDisplay').textContent = currentUser.name;
            document.getElementById('userEmailDisplay').textContent = currentUser.email;
            document.getElementById('userAvatar').textContent = currentUser.name.charAt(0).toUpperCase();
            document.getElementById('profileName').value = currentUser.name;
            document.getElementById('profileEmail').value = currentUser.email;
            
            // Charger les cours de l'utilisateur
            const myCourses = userCourses[currentUser.id] || [];
            const grid = document.getElementById('userCoursesGrid');
            
            if (myCourses.length === 0) {
                grid.innerHTML = '<p style="text-align: center; color: #6b7280; grid-column: 1/-1;">Aucun cours commencé. Utilisez la recherche IA pour trouver des cours !</p>';
            } else {
                grid.innerHTML = myCourses.map(course => `
                    <div class="course-card" onclick="openVideo('${course.id}')">
                        <div class="course-image">
                            <div style="font-size: 4rem;">${course.thumbnail}</div>
                        </div>
                        <div class="course-info">
                            <h3>${course.title}</h3>
                            <div class="progress-bar">
                                <div class="progress-fill" style="width: ${course.progress || 0}%;"></div>
                            </div>
                            <p style="font-size: 0.875rem; margin-top: 0.5rem; color: #6b7280;">${course.progress || 0}% complété</p>
                        </div>
                    </div>
                `).join('');
            }
            

            // Mettre à jour les stats
            document.getElementById('lessonsCompleted').textContent = myCourses.filter(c => (c.progress || 0) > 90).length;
            document.getElementById('learningTime').textContent = Math.floor(myCourses.length * 2.5) + 'h';
        }

        function showDashboardTab(tabName) {
            ['myCourses', 'aiSearch', 'progress', 'certificates', 'profile'].forEach(tab => {
                document.getElementById(tab + 'Tab').classList.add('hidden');
            });
            document.getElementById(tabName + 'Tab').classList.remove('hidden');

            
            document.querySelectorAll('.sidebar-menu a').forEach(link => link.classList.remove('active'));
            event.target.classList.add('active');
            
            if (tabName === 'myCourses') updateDashboard();
        }

        function performDashboardSearch() {
            const query = document.getElementById('dashboardSearchInput').value.trim();
            if (!query) return;
            
            const results = searchCoursesAI(query);
            const container = document.getElementById('dashboardResults');
            
            container.innerHTML = `
                <h3 style="margin-bottom: 1rem; color: var(--dark);">Résultats pour "${query}"</h3>
                <div class="course-grid">
                    ${results.map(course => `
                        <div class="course-card" onclick="openVideo('${course.id}')">
                            <div class="course-image">
                                <div class="ai-recommended">IA Pick</div>
                                <div style="font-size: 3rem;">${course.thumbnail}</div>
                            </div>
                            <div class="course-info">
                                <h3>${course.title}</h3>
                                <div class="course-channel">${course.channel}</div>
                                <div class="quality-score">
                                    <span>⭐ Score: ${course.quality}%</span>
                                </div>
                            </div>
                        </div>
                    `).join('')}
                </div>
            `;
        }

        function updateProfile(e) {
            e.preventDefault();
            const newName = document.getElementById('profileName').value;
            const newEmail = document.getElementById('profileEmail').value;
            
            const userIndex = users.findIndex(u => u.id === currentUser.id);
            if (userIndex !== -1) {
                users[userIndex].name = newName;
                users[userIndex].email = newEmail;
                currentUser.name = newName;
                currentUser.email = newEmail;
                
                localStorage.setItem('tc_users', JSON.stringify(users));
                saveSession();
                updateDashboard();
                showToast('Profil mis à jour avec succès !', 'success');
            }
        }

        // Administration
        function updateAdminStats() {
            document.getElementById('totalUsers').textContent = users.length;
            document.getElementById('activeUsers').textContent = users.filter(u => u.isPaid).length;
            document.getElementById('pendingPayments').textContent = transactions.filter(t => t.status === 'pending').length;
            
            const monthlyRevenue = transactions
                .filter(t => t.status === 'completed' && t.type === 'monthly_subscription')
                .reduce((sum, t) => sum + t.amount, 0);
            document.getElementById('monthlyRevenue').textContent = monthlyRevenue + ' Gdes';

            
            updateTransactionsTable();
        }

        function updateTransactionsTable() {
            const tbody = document.getElementById('transactionsTable');
            tbody.innerHTML = '';
            
            transactions.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
            
            transactions.forEach(t => {
                const row = tbody.insertRow();
                row.innerHTML = `
                    <td>${t.id.substr(-6)}</td>
                    <td>${t.userName}</td>
                    <td>${t.amount} Gdes</td>
                    <td>${t.type === 'monthly_subscription' ? 'Abonnement' : 'Cours'}</td>
                    <td>${t.method.toUpperCase()}</td>
                    <td>${new Date(t.createdAt).toLocaleDateString('fr-FR')}</td>
                    <td><span class="status-badge status-${t.status}">${t.status === 'completed' ? 'Payé' : 'En attente'}</span></td>
                    <td>
                        ${t.status === 'pending' ? 
                            `<button class="btn btn-primary" onclick="validateTransaction('${t.id}')" style="padding: 0.25rem 0.5rem; font-size: 0.875rem;">Valider</button>` : 
                            '<span style="color: var(--success);">✓</span>'}
                    </td>
                `;
            });

        }

        function validateTransaction(transactionId) {
            const transaction = transactions.find(t => t.id === transactionId);
            if (transaction) {
                transaction.status = 'completed';
                transaction.verifiedAt = new Date().toISOString();
                
                const user = users.find(u => u.id === transaction.userId);
                if (user) {
                    user.isPaid = true;
                }
                
                localStorage.setItem('tc_transactions', JSON.stringify(transactions));

                localStorage.setItem('tc_users', JSON.stringify(users));
                
                showToast('Transaction validée avec succès !', 'success');
                updateAdminStats();
            }
        }

        // Utilitaires
        function showToast(message, type = 'success') {
            const toast = document.getElementById('toast');
            document.getElementById('toastMessage').textContent = message;
            document.getElementById('toastIcon').textContent = type === 'success' ? '✓' : '✕';
            toast.className = 'toast ' + (type === 'error' ? 'error' : '');
            toast.classList.remove('hidden');
            setTimeout(() => {
                toast.classList.add('hidden');
            }, 3000);
        }
    