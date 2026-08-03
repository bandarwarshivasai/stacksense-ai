from collections import defaultdict


class TechnologyScore:

    def __init__(self):
        self.scores = defaultdict(int)
        self.categories = {}

    def add(self, category: str, technology: str, points: int):

        self.scores[technology] += points
        self.categories[technology] = category

    def merge(self, other):
        for tech, score in other.scores.items():
            self.scores[tech] += score
        self.categories.update(other.categories)

    def get_results(self):

        thresholds = {
            "languages": 40,
            "frontend": 60,
            "backend": 80,
            "styling": 40,
            "database": 80,
            "orm": 80,
            "package_manager": 40,
            "build_tools": 40,
            "testing": 40,
            "state_management": 60,
            "authentication": 80,
            "cloud": 100,
            "mobile": 80,
            "ai_ml": 100,
            "analytics": 60,
            "logging": 60,
            "api": 60,
            "devops": 40
        }

        result = {category: [] for category in thresholds}

        for tech, score in self.scores.items():

            category = self.categories.get(tech)

            if not category:
                continue

            required_score = thresholds.get(category, 50)

            if score >= required_score:
                result[category].append(tech)

        for category in result:
            result[category].sort()

        return result