import datetime
import unittest
from export_tools import board_list, change_rows, reviews, news

class Tests(unittest.TestCase):
    def test_boards(self):
        result=board_list([dict(domain="a",isHiring=True),dict(domain="b",isHiring=True),dict(domain="c",isHiring=False)], {"a":"ashby:a","c":"lever:c"})
        self.assertEqual(result["unverified"],["b"])
        self.assertEqual(result["input"]["customBoards"],["ashby:a"])

    def test_clocks(self):
        result=reviews([dict(appId="1",publishedAt="2026-12-20",rating=1,bugTags=["login"]),dict(appId="1",publishedAt="2026-12-22",rating=4)],datetime.date(2026,12,22))
        self.assertEqual(result[0]["before"]["oneStarTags"],{"login":1})
        self.assertEqual(result[0]["after"]["negativePct"],0)

    def test_change(self):
        for row in [dict(source="us_sam",opportunityId="123"),dict(publicationNumber="1234")]:
            self.assertFalse(change_rows([row],[row]))
            self.assertEqual(change_rows([{**row,"title":"New"}],[row])[0]["fields"],["title"])
            self.assertFalse(change_rows([],[row]))

    def test_news(self):
        result=news([dict(url="a",urlStatus="publisher"),dict(url="b",urlStatus="unresolved")])
        self.assertEqual(result["bySource"]["unknown"]["publisherPct"],50)

if __name__=="__main__":
    unittest.main()
