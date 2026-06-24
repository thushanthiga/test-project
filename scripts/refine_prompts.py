import asyncio
import pandas as pd
import os
import random
import string
import re
from playwright.async_api import async_playwright

# Configuration
EXCEL_FILE = "/Users/daakka/Documents/test project/excel/prompt_data.xlsx"

def get_random_string(length):
    return ''.join(random.choice(string.ascii_lowercase) for _ in range(length))

async def create_account_and_activate_plan(page):
    email = f"user_{get_random_string(6)}@example.com"
    password = "SafePassword123!"
    
    print(f"Creating account: {email}")
    try:
        await page.goto("https://dev-app.wmp.apptimus.lk/sign-up-email", timeout=60000)
        await page.wait_for_load_state("networkidle")
        
        inputs = await page.query_selector_all('input')
        if len(inputs) < 4:
            print("Error: Could not find signup inputs.")
            return None
            
        await inputs[0].fill("Automation Agent")
        await inputs[1].fill(email)
        await inputs[2].fill(password)
        await inputs[3].fill(password)
        await page.click('button[type="submit"]')
        await page.wait_for_load_state("networkidle")
        await page.wait_for_timeout(3000)
        
        print("Activating Free plan...")
        await page.goto("https://dev-app.wmp.apptimus.lk/pricing", timeout=60000)
        await page.wait_for_load_state("networkidle")
        await page.wait_for_timeout(3000)
        
        get_started_btn = await page.query_selector('div:has-text("Free") >> button:has-text("Get Started")')
        if get_started_btn:
            await get_started_btn.click()
            await page.wait_for_timeout(5000)
            return email
        else:
            print("Could not find Free plan button.")
            return None
    except Exception as e:
        print(f"Error during account setup: {e}")
        return None

async def process_prompt(page, raw_prompt):
    print(f"Processing: {raw_prompt[:30]}...")
    try:
        await page.goto("https://dev-app.wmp.apptimus.lk/chat?id=new", timeout=60000)
        await page.wait_for_load_state("networkidle")
        await page.wait_for_timeout(3000)
        
        # Fill textarea
        textarea = await page.wait_for_selector('textarea', timeout=1000000)
        await textarea.fill(raw_prompt)
        await page.click('button:has-text("Refine Prompt")')
        
        print("Waiting for score modal...")
        await page.wait_for_selector('div[role="dialog"]', timeout=300000)
        await page.wait_for_timeout(6000) # Wait for content
        
        ai_score = "N/A"
        feedback = "N/A"
        refined_prompt = "N/A"
        qa_history = []
        
        modal = await page.query_selector('div[role="dialog"]')
        if modal:
            # 1. Capture Score & Feedback
            await modal.evaluate('elem => elem.scrollTop = elem.scrollHeight')
            modal_text = await modal.inner_text()
            score_match = re.search(r'(\d+)\s*/\s*100', modal_text)
            if score_match:
                ai_score = score_match.group(1)
            
            lines = [line.strip() for line in modal_text.split('\n') if line.strip()]
            for line in lines:
                if len(line) > 50 and all(x not in line for x in ["SCORE", "clarity", "Skip", "Start"]):
                    feedback = line
                    break
            
            print(f"Found Score: {ai_score}")
            
            # 2. Check for refinements
            refine_btn = await modal.query_selector('button:has-text("Start Refining")')
            if refine_btn:
                await refine_btn.click()
                print("Clicked Start Refining.")
                await page.wait_for_timeout(5000)
                
                # 3. Wizard Interaction
                for step in range(30):
                    try:
                        # Robust question detection: find the FIRST H3 in the modal
                        # Wait for skeleton to potentially disappear by checking if H3 has text
                        await page.wait_for_selector('div[role="dialog"] h3', timeout=300000)
                        question_elem = await page.query_selector('div[role="dialog"] h3')
                        q_text = await question_elem.inner_text()
                        
                        # If skeleton loading, wait longer
                        if not q_text.strip() or "of" in q_text.lower(): # "Step X of Y" is often above/near
                            # Re-check for the actual question text
                            await page.wait_for_timeout(2000)
                            q_text = await question_elem.inner_text()
                        
                        if not q_text.strip():
                            print("No question text found, breaking.")
                            break
                            
                        print(f"Step {step+1}: {q_text[:40]}...")
                        
                        # Find all buttons that look like choices
                        # They are usually rounded-full and border, but let's be more general
                        # and exclude footer buttons
                        all_btns = await page.query_selector_all('div[role="dialog"] button')
                        suggestions = []
                        for b in all_btns:
                            t = (await b.inner_text()).strip()
                            # Footer buttons are Back and Skip
                            if t and t not in ["Back", "Skip", "Next", "Continue", "Finish", "Close", "X", "Refine", "Generate Prompt"]:
                                # Extra check: verify it's a visible suggestion
                                suggestions.append(b)
                        
                        if suggestions:
                            choice_btn = suggestions[0]
                            choice_text = (await choice_btn.inner_text()).strip()
                            qa_history.append(f"Q: {q_text}\nA: {choice_text}")
                            await choice_btn.click()
                            print(f"Answered: {choice_text}")
                            await page.wait_for_timeout(1500)
                            
                            # Click Next if it exists
                            next_btn = await page.query_selector('div[role="dialog"] button:has-text("Next")')
                            if not next_btn:
                                next_btn = await page.query_selector('div[role="dialog"] button:has-text("Continue")')
                            
                            is_final = False
                            if not next_btn:
                                next_btn = await page.query_selector('div[role="dialog"] button:has-text("Refine")')
                                if next_btn:
                                    is_final = True
                            if not next_btn:
                                next_btn = await page.query_selector('div[role="dialog"] button:has-text("Finish")')
                                if next_btn:
                                    is_final = True
                            if not next_btn:
                                next_btn = await page.query_selector('div[role="dialog"] button:has-text("Generate Prompt")')
                                if next_btn:
                                    is_final = True
                                    
                            if not next_btn:
                                print(f"WARNING: Could not find Next/Continue/Refine/Finish. Available buttons:")
                                for b in all_btns:
                                    btxt = (await b.inner_text()).strip()
                                    print(f"  - '{btxt}'")
                            
                            if next_btn:
                                await next_btn.click()
                                print(f"Clicked progress button (final: {is_final}).")
                                if is_final:
                                    break
                            
                            await page.wait_for_timeout(2500)
                            
                            # Anti-loop check
                            if qa_history and len(qa_history) >= 2 and qa_history[-1].startswith(qa_history[-2].split('\\n')[0]):
                                print("Loop detected (same question). Breaking.")
                                break
                        else:
                            # Try Skip if no suggestions
                            skip_btn = await page.query_selector('div[role="dialog"] button:has-text("Skip")')
                            if skip_btn:
                                print("No suggestions found. Clicking Skip.")
                                qa_history.append(f"Q: {q_text}\nA: [Skipped]")
                                await skip_btn.click()
                                await page.wait_for_timeout(1500)
                            else:
                                print("Neither suggestion nor skip found.")
                                break
                    except Exception as e:
                        print(f"Wizard finished or interrupted: {e}")
                        break
                
                print("Refinement interaction done. Waiting 3 minutes for prompt to generate...")
                await page.wait_for_timeout(180000)
                
                # Final Prompt Extraction
                # Look for the chat bubbles in the main area
                bubbles = await page.query_selector_all('.leading-relaxed')
                if bubbles:
                    # The last bubble should be the refined prompt
                    refined_prompt = await bubbles[-1].inner_text()
                
                if refined_prompt == "N/A" or raw_prompt in refined_prompt:
                    # Fallback to searching page text
                    content = await page.inner_text('body')
                    if "Refined Prompt" in content:
                        parts = content.split("Refined Prompt")
                        refined_prompt = parts[-1].split("COSTAR")[0].strip()
            else:
                print("No refinement button found (maybe score 100).")
        
        final_qa = feedback if feedback != "N/A" else ""
        if qa_history:
            final_qa += "\n\n--- INTERACTION HISTORY ---\n\n" + "\n\n".join(qa_history)
            
        return refined_prompt, final_qa, ai_score
        
    except Exception as e:
        print(f"Error: {e}")
        return "ERROR", str(e), "N/A"

async def main():
    if not os.path.exists(EXCEL_FILE):
        return
    
    df = pd.read_excel(EXCEL_FILE)
    df["ai score"] = df["ai score"].astype(object)
    df["Q&A"] = df["Q&A"].astype(object)
    df["refined prompt"] = df["refined prompt"].astype(object)
    
    async with async_playwright() as p:
        browser = await p.chromium.launch(headless=True)
        context = await browser.new_context()
        page = await context.new_page()
        
        prompts_processed = 0
        account_email = await create_account_and_activate_plan(page)
        
        for index, row in df.iterrows():
            qa_val = str(row["Q&A"])
            
            # Skip if already processed successfully (it has a refined prompt)
            if pd.notna(row["refined prompt"]) and str(row["refined prompt"]).strip() not in ["", "nan", "N/A"]:
                print(f"Row {index} already processed. Skipping.")
                continue
            
            # Force re-process for all for high-quality verification
            if prompts_processed >= 2:
                print("Limit reached. New account.")
                account_email = await create_account_and_activate_plan(page)
                prompts_processed = 0
            
            if not account_email: break
                
            refined, qa, score = await process_prompt(page, str(row["raw prompt"]))
            
            df.at[index, "refined prompt"] = refined
            df.at[index, "Q&A"] = qa
            df.at[index, "ai score"] = score
            
            df.to_excel(EXCEL_FILE, index=False)
            prompts_processed += 1
            print(f"Updated row {index}")

        await browser.close()
        print("Done!")

if __name__ == "__main__":
    asyncio.run(main())
