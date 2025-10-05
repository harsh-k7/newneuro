import os
import logging
from datetime import datetime
from flask import Flask, request, jsonify
from flask_cors import CORS
import spacy
import re
from textstat import flesch_reading_ease
import nltk
from nltk.sentiment import SentimentIntensityAnalyzer
from sklearn.feature_extraction.text import TfidfVectorizer
import numpy as np

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Initialize Flask app
app = Flask(__name__)
CORS(app)

# Global variables for ML models
nlp = None
sia = None
tfidf_vectorizer = None

def initialize_models():
    """Initialize NLP models and download required data."""
    global nlp, sia, tfidf_vectorizer
    
    try:
        # Download required NLTK data
        try:
            nltk.data.find('vader_lexicon')
        except LookupError:
            nltk.download('vader_lexicon')
        
        # Load spaCy model (en_core_web_sm)
        try:
            nlp = spacy.load("en_core_web_sm")
        except OSError:
            logger.warning("spaCy model 'en_core_web_sm' not found. Using basic tokenization.")
            nlp = None
        
        # Initialize sentiment analyzer
        sia = SentimentIntensityAnalyzer()
        
        # Initialize TF-IDF vectorizer
        tfidf_vectorizer = TfidfVectorizer(
            max_features=1000,
            stop_words='english',
            ngram_range=(1, 2)
        )
        
        logger.info("AI models initialized successfully")
        
    except Exception as e:
        logger.error(f"Error initializing models: {str(e)}")

def extract_keywords(text, max_keywords=10):
    """Extract keywords from text using spaCy or basic text processing."""
    if not text:
        return []
    
    try:
        if nlp:
            # Use spaCy for better keyword extraction
            doc = nlp(text.lower())
            keywords = []
            
            for token in doc:
                if (token.pos_ in ['NOUN', 'ADJ', 'VERB'] and 
                    not token.is_stop and 
                    not token.is_punct and 
                    len(token.text) > 2):
                    keywords.append(token.lemma_)
            
            # Remove duplicates and limit
            keywords = list(set(keywords))[:max_keywords]
            
        else:
            # Basic keyword extraction
            words = re.findall(r'\b[a-zA-Z]{3,}\b', text.lower())
            stop_words = {'the', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of', 'with', 'by', 'from', 'up', 'about', 'into', 'through', 'during', 'before', 'after', 'above', 'below', 'between', 'among', 'within', 'without', 'upon', 'over', 'under'}
            keywords = [word for word in words if word not in stop_words]
            keywords = list(set(keywords))[:max_keywords]
        
        return keywords
        
    except Exception as e:
        logger.error(f"Error extracting keywords: {str(e)}")
        return []

def categorize_idea(title, description, provided_category=None):
    """Analyze and potentially refine idea category."""
    if provided_category and provided_category != 'other':
        return provided_category
    
    text = f"{title} {description}".lower()
    
    # Define category keywords
    category_keywords = {
        'technology': ['ai', 'artificial intelligence', 'machine learning', 'software', 'app', 'platform', 'digital', 'tech', 'algorithm', 'data', 'automation', 'cloud', 'mobile', 'web', 'api', 'database'],
        'environment': ['environment', 'eco', 'green', 'sustainable', 'climate', 'renewable', 'energy', 'solar', 'recycling', 'carbon', 'pollution', 'waste', 'conservation'],
        'education': ['education', 'learning', 'school', 'student', 'teacher', 'university', 'course', 'training', 'knowledge', 'skill', 'academic', 'research'],
        'healthcare': ['health', 'medical', 'medicine', 'patient', 'doctor', 'hospital', 'treatment', 'diagnosis', 'therapy', 'wellness', 'fitness', 'disease'],
        'finance': ['finance', 'financial', 'money', 'payment', 'banking', 'investment', 'trading', 'cryptocurrency', 'blockchain', 'fintech', 'budget', 'loan'],
        'social': ['social', 'community', 'people', 'network', 'connect', 'sharing', 'collaboration', 'communication', 'relationship', 'society'],
        'entertainment': ['entertainment', 'game', 'gaming', 'music', 'video', 'movie', 'content', 'media', 'streaming', 'fun', 'creative', 'art']
    }
    
    # Score each category
    category_scores = {}
    for category, keywords in category_keywords.items():
        score = sum(1 for keyword in keywords if keyword in text)
        category_scores[category] = score
    
    # Return category with highest score, or 'other' if no clear match
    max_score = max(category_scores.values()) if category_scores else 0
    if max_score > 0:
        return max(category_scores, key=category_scores.get)
    
    return provided_category or 'other'

def calculate_impact_score(title, description, category):
    """Calculate potential impact score (1-10)."""
    try:
        text = f"{title} {description}"
        
        # Base scoring factors
        score = 5.0  # Start with middle score
        
        # Length factor (more detailed = potentially higher impact)
        if len(description) > 500:
            score += 1.0
        elif len(description) < 100:
            score -= 1.0
        
        # Sentiment analysis
        if sia:
            sentiment = sia.polarity_scores(text)
            # Positive sentiment might indicate higher perceived impact
            score += sentiment['pos'] * 2 - sentiment['neg'] * 1
        
        # High-impact keywords
        high_impact_words = ['revolutionary', 'innovative', 'breakthrough', 'solve', 'problem', 'improve', 'efficient', 'global', 'scale', 'millions', 'worldwide', 'transform']
        impact_word_count = sum(1 for word in high_impact_words if word.lower() in text.lower())
        score += min(impact_word_count * 0.5, 2.0)
        
        # Category-based adjustments
        category_multipliers = {
            'healthcare': 1.2,
            'environment': 1.15,
            'education': 1.1,
            'technology': 1.05,
            'social': 1.0,
            'finance': 0.95,
            'entertainment': 0.9,
            'other': 1.0
        }
        score *= category_multipliers.get(category, 1.0)
        
        # Ensure score is within bounds
        score = max(1.0, min(10.0, score))
        
        return round(score, 1)
        
    except Exception as e:
        logger.error(f"Error calculating impact score: {str(e)}")
        return 5.0

def calculate_feasibility_score(title, description, category):
    """Calculate feasibility score (1-10)."""
    try:
        text = f"{title} {description}".lower()
        
        # Base scoring
        score = 5.0
        
        # Readability factor (clearer descriptions might be more feasible)
        readability = flesch_reading_ease(description)
        if readability > 60:  # Easy to read
            score += 1.0
        elif readability < 30:  # Hard to read
            score -= 0.5
        
        # Complexity indicators
        complex_words = ['quantum', 'artificial general intelligence', 'fusion', 'teleportation', 'time travel']
        if any(word in text for word in complex_words):
            score -= 2.0
        
        # Feasibility keywords
        feasible_words = ['simple', 'existing', 'proven', 'available', 'current', 'standard', 'basic', 'straightforward']
        feasible_count = sum(1 for word in feasible_words if word in text)
        score += min(feasible_count * 0.3, 1.5)
        
        # Resource requirements
        resource_words = ['expensive', 'costly', 'billion', 'massive', 'huge infrastructure']
        if any(word in text for word in resource_words):
            score -= 1.0
        
        # Technology readiness
        tech_ready_words = ['mobile app', 'website', 'software', 'online platform', 'existing technology']
        if any(word in text for word in tech_ready_words):
            score += 1.0
        
        # Category-based adjustments
        category_multipliers = {
            'technology': 1.1,
            'social': 1.05,
            'education': 1.0,
            'finance': 0.95,
            'healthcare': 0.9,
            'environment': 0.85,
            'entertainment': 1.0,
            'other': 1.0
        }
        score *= category_multipliers.get(category, 1.0)
        
        # Ensure score is within bounds
        score = max(1.0, min(10.0, score))
        
        return round(score, 1)
        
    except Exception as e:
        logger.error(f"Error calculating feasibility score: {str(e)}")
        return 5.0

def analyze_market_potential(title, description, category):
    """Analyze market potential and provide insights."""
    try:
        text = f"{title} {description}".lower()
        
        market_indicators = {
            'high': ['billion', 'million users', 'global market', 'worldwide', 'everyone needs'],
            'medium': ['thousand users', 'local market', 'niche', 'specific group'],
            'low': ['few people', 'small group', 'personal use']
        }
        
        for level, indicators in market_indicators.items():
            if any(indicator in text for indicator in indicators):
                return level
        
        # Category-based market potential
        category_market = {
            'technology': 'high',
            'healthcare': 'high',
            'finance': 'high',
            'education': 'medium',
            'social': 'medium',
            'environment': 'medium',
            'entertainment': 'medium',
            'other': 'medium'
        }
        
        return category_market.get(category, 'medium')
        
    except Exception as e:
        logger.error(f"Error analyzing market potential: {str(e)}")
        return 'medium'

@app.route('/health', methods=['GET'])
def health_check():
    """Health check endpoint."""
    return jsonify({
        'status': 'healthy',
        'service': 'neuroo-ai-service',
        'timestamp': datetime.now().isoformat(),
        'models_loaded': {
            'spacy': nlp is not None,
            'sentiment_analyzer': sia is not None,
            'tfidf_vectorizer': tfidf_vectorizer is not None
        }
    })

@app.route('/analyze', methods=['POST'])
def analyze_idea():
    """Main endpoint for analyzing ideas."""
    try:
        data = request.get_json()
        
        if not data:
            return jsonify({'error': 'No data provided'}), 400
        
        title = data.get('title', '').strip()
        description = data.get('description', '').strip()
        category = data.get('category', 'other')
        
        if not title or not description:
            return jsonify({'error': 'Title and description are required'}), 400
        
        logger.info(f"Analyzing idea: {title[:50]}...")
        
        # Perform analysis
        keywords = extract_keywords(f"{title} {description}")
        refined_category = categorize_idea(title, description, category)
        impact_score = calculate_impact_score(title, description, refined_category)
        feasibility_score = calculate_feasibility_score(title, description, refined_category)
        market_potential = analyze_market_potential(title, description, refined_category)
        
        # Calculate overall score
        overall_score = round((impact_score + feasibility_score) / 2, 1)
        
        # Generate insights
        insights = []
        
        if impact_score >= 8:
            insights.append("High impact potential - could solve significant problems")
        elif impact_score <= 4:
            insights.append("Consider expanding the scope or impact of your idea")
        
        if feasibility_score >= 8:
            insights.append("Highly feasible - existing technology can support this")
        elif feasibility_score <= 4:
            insights.append("May require breakthrough technology or significant resources")
        
        if market_potential == 'high':
            insights.append("Large market opportunity identified")
        elif market_potential == 'low':
            insights.append("Consider expanding target market")
        
        # Analysis result
        analysis_result = {
            'impactScore': impact_score,
            'feasibilityScore': feasibility_score,
            'overallScore': overall_score,
            'keywords': keywords,
            'suggestedCategory': refined_category,
            'marketPotential': market_potential,
            'insights': insights,
            'analysisDate': datetime.now().isoformat(),
            'confidence': min(0.8, len(description) / 500)  # Confidence based on description length
        }
        
        logger.info(f"Analysis completed for idea: {title[:50]}... (Impact: {impact_score}, Feasibility: {feasibility_score})")
        
        return jsonify(analysis_result)
        
    except Exception as e:
        logger.error(f"Error analyzing idea: {str(e)}")
        return jsonify({
            'error': 'Analysis failed',
            'message': str(e)
        }), 500

@app.route('/match', methods=['POST'])
def suggest_matches():
    """Suggest potential collaborators based on user profile and idea."""
    try:
        data = request.get_json()
        
        user_role = data.get('userRole', '')
        user_interests = data.get('userInterests', [])
        idea_category = data.get('ideaCategory', '')
        idea_keywords = data.get('ideaKeywords', [])
        
        # Simple matching logic based on complementary roles
        role_matches = {
            'citizen': ['techie', 'founder'],
            'techie': ['founder', 'citizen', 'investor'],
            'founder': ['techie', 'investor', 'citizen'],
            'investor': ['founder', 'techie']
        }
        
        suggested_roles = role_matches.get(user_role, [])
        
        # Generate matching suggestions
        suggestions = {
            'recommendedRoles': suggested_roles,
            'matchingCriteria': {
                'category': idea_category,
                'keywords': idea_keywords[:5]  # Top 5 keywords
            },
            'matchingTips': [
                f"Look for {' or '.join(suggested_roles)} interested in {idea_category}",
                "Consider users with complementary skills",
                "Focus on active community members"
            ]
        }
        
        return jsonify(suggestions)
        
    except Exception as e:
        logger.error(f"Error suggesting matches: {str(e)}")
        return jsonify({
            'error': 'Matching failed',
            'message': str(e)
        }), 500

@app.errorhandler(404)
def not_found(error):
    """Handle 404 errors."""
    return jsonify({'error': 'Endpoint not found'}), 404

@app.errorhandler(500)
def internal_error(error):
    """Handle 500 errors."""
    logger.error(f"Internal server error: {str(error)}")
    return jsonify({'error': 'Internal server error'}), 500

if __name__ == '__main__':
    # Initialize models on startup
    initialize_models()
    
    # Start the Flask app
    port = int(os.getenv('PORT', 8001))
    debug = os.getenv('FLASK_ENV') == 'development'
    
    logger.info(f"Starting Neuroo AI Service on port {port}")
    app.run(host='0.0.0.0', port=port, debug=debug)
