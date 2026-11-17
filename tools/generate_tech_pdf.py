from pathlib import Path
from reportlab.lib import colors
from reportlab.lib.enums import TA_CENTER, TA_LEFT
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.lib.units import cm
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import (
    SimpleDocTemplate,
    Paragraph,
    Spacer,
    Preformatted,
    Table,
    TableStyle,
    PageBreak,
)


ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "docs" / "技术文档.md"
OUTPUT = ROOT / "output" / "pdf" / "智航未来-技术文档.pdf"

OUTPUT.parent.mkdir(parents=True, exist_ok=True)

pdfmetrics.registerFont(TTFont("MSYH", "C:/Windows/Fonts/msyh.ttc"))
pdfmetrics.registerFont(TTFont("MSYHBD", "C:/Windows/Fonts/msyhbd.ttc"))


styles = getSampleStyleSheet()

title_style = ParagraphStyle(
    "CNTitle",
    parent=styles["Title"],
    fontName="MSYHBD",
    fontSize=22,
    leading=30,
    alignment=TA_CENTER,
    textColor=colors.HexColor("#17203A"),
    spaceAfter=6,
)

subtitle_style = ParagraphStyle(
    "CNSubtitle",
    parent=styles["Normal"],
    fontName="MSYH",
    fontSize=11,
    leading=16,
    alignment=TA_CENTER,
    textColor=colors.HexColor("#5B657C"),
    spaceAfter=16,
)

h1_style = ParagraphStyle(
    "CNH1",
    parent=styles["Heading1"],
    fontName="MSYHBD",
    fontSize=15,
    leading=21,
    textColor=colors.HexColor("#17203A"),
    spaceBefore=16,
    spaceAfter=8,
)

h2_style = ParagraphStyle(
    "CNH2",
    parent=styles["Heading2"],
    fontName="MSYHBD",
    fontSize=12.5,
    leading=18,
    textColor=colors.HexColor("#2B5B9F"),
    spaceBefore=10,
    spaceAfter=6,
)

body_style = ParagraphStyle(
    "CNBody",
    parent=styles["BodyText"],
    fontName="MSYH",
    fontSize=10.5,
    leading=17,
    textColor=colors.HexColor("#222B3C"),
    alignment=TA_LEFT,
    spaceAfter=7,
)

bullet_style = ParagraphStyle(
    "CNBullet",
    parent=body_style,
    leftIndent=14,
    bulletIndent=2,
    spaceAfter=3,
)

numbered_style = ParagraphStyle(
    "CNNumbered",
    parent=body_style,
    leftIndent=16,
    spaceAfter=3,
)

code_style = ParagraphStyle(
    "CNCode",
    parent=styles["Code"],
    fontName="MSYH",
    fontSize=8.8,
    leading=13,
    textColor=colors.HexColor("#DCE7FF"),
    backColor=colors.HexColor("#17203A"),
    borderPadding=9,
    leftIndent=2,
    rightIndent=2,
    spaceBefore=7,
    spaceAfter=9,
)

meta_style = ParagraphStyle(
    "CNMeta",
    parent=body_style,
    fontSize=10,
    leading=16,
    textColor=colors.HexColor("#45506B"),
    spaceAfter=3,
)


def on_page(canvas, doc):
    canvas.saveState()
    width, height = A4
    canvas.setStrokeColor(colors.HexColor("#DCE3F0"))
    canvas.setLineWidth(0.7)
    canvas.line(2 * cm, 1.5 * cm, width - 2 * cm, 1.5 * cm)
    canvas.setFont("MSYH", 8.5)
    canvas.setFillColor(colors.HexColor("#7A8498"))
    canvas.drawString(2 * cm, 1.1 * cm, "智航未来 · AI 大学生成长伙伴")
    canvas.drawRightString(width - 2 * cm, 1.1 * cm, f"第 {doc.page} 页")
    canvas.restoreState()


def add_table(rows):
    header = [str(cell).strip() for cell in rows[0]]
    body = [[str(cell).strip() for cell in row] for row in rows[2:]]

    table_data = [header] + body
    table = Table(
        table_data,
        colWidths=None,
        repeatRows=1,
        hAlign="LEFT",
    )

    table.setStyle(
        TableStyle(
            [
                ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#2B5B9F")),
                ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
                ("FONTNAME", (0, 0), (-1, 0), "MSYHBD"),
                ("FONTNAME", (0, 1), (-1, -1), "MSYH"),
                ("FONTSIZE", (0, 0), (-1, -1), 9),
                ("LEADING", (0, 0), (-1, -1), 13),
                ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.white, colors.HexColor("#F4F7FC")]),
                ("GRID", (0, 0), (-1, -1), 0.5, colors.HexColor("#C9D3E5")),
                ("VALIGN", (0, 0), (-1, -1), "TOP"),
                ("LEFTPADDING", (0, 0), (-1, -1), 6),
                ("RIGHTPADDING", (0, 0), (-1, -1), 6),
                ("TOPPADDING", (0, 0), (-1, -1), 5),
                ("BOTTOMPADDING", (0, 0), (-1, -1), 5),
            ]
        )
    )

    return table


def parse_markdown(text):
    lines = text.splitlines()
    story = []
    index = 0

    def render_inline(value):
        # 仅做轻量处理：保留基础文本，将 ** 转为粗体提示不需要复杂解析。
        return value.replace("`", "").replace("**", "")

    while index < len(lines):
        line = lines[index]
        stripped = line.strip()

        if not stripped:
            index += 1
            continue

        if stripped.startswith("```"):
            code_lines = []
            index += 1
            while index < len(lines) and not lines[index].strip().startswith("```"):
                code_lines.append(lines[index])
                index += 1
            index += 1
            story.append(Preformatted("\n".join(code_lines), code_style))
            continue

        if stripped.startswith("|"):
            table_lines = []
            while index < len(lines) and lines[index].strip().startswith("|"):
                table_lines.append(lines[index].strip())
                index += 1

            rows = []
            for table_line in table_lines:
                cells = table_line.strip("|").split("|")
                rows.append(cells)

            if len(rows) >= 2:
                story.append(Spacer(1, 3))
                story.append(add_table(rows))
                story.append(Spacer(1, 9))
            continue

        if stripped.startswith("# "):
            story.append(Paragraph(render_inline(stripped[2:]), title_style))
            story.append(
                Paragraph(
                    "郑州电子信息职业技术学院 · 清禾团队",
                    subtitle_style,
                )
            )
            index += 1
            continue

        if stripped.startswith("## "):
            story.append(Paragraph(render_inline(stripped[3:]), h1_style))
            index += 1
            continue

        if stripped.startswith("### "):
            story.append(Paragraph(render_inline(stripped[4:]), h2_style))
            index += 1
            continue

        if stripped.startswith("#### "):
            story.append(Paragraph(render_inline(stripped[5:]), h2_style))
            index += 1
            continue

        if stripped.startswith("- "):
            items = []
            while index < len(lines) and lines[index].strip().startswith("- "):
                items.append(render_inline(lines[index].strip()[2:]))
                index += 1
            for item in items:
                story.append(
                    Paragraph(item, bullet_style, bulletText="•")
                )
            story.append(Spacer(1, 4))
            continue

        if stripped[:2] in {"1.", "2.", "3.", "4.", "5.", "6.", "7.", "8.", "9."}:
            items = []
            while index < len(lines):
                current = lines[index].strip()
                if len(current) >= 3 and current[:2] in {
                    "1.", "2.", "3.", "4.", "5.", "6.", "7.", "8.", "9."
                }:
                    items.append(render_inline(current[current.find(".") + 1 :].strip()))
                    index += 1
                else:
                    break
            for number, item in enumerate(items, start=1):
                story.append(
                    Paragraph(item, numbered_style, bulletText=f"{number}.")
                )
            story.append(Spacer(1, 4))
            continue

        story.append(Paragraph(render_inline(stripped), body_style))
        index += 1

    return story


def main():
    text = SOURCE.read_text(encoding="utf-8")
    story = parse_markdown(text)

    doc = SimpleDocTemplate(
        str(OUTPUT),
        pagesize=A4,
        rightMargin=2 * cm,
        leftMargin=2 * cm,
        topMargin=2 * cm,
        bottomMargin=2.2 * cm,
        title="智航未来-技术文档",
        author="清禾团队",
    )

    doc.build(story, onFirstPage=on_page, onLaterPages=on_page)
    print(OUTPUT)


if __name__ == "__main__":
    main()
