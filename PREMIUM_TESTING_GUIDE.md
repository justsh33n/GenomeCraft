# 🧬 Genomecraft Premium Features Testing Guide

## 🚀 **Quick Start - Testing Premium Features**

### **1. Launch Fun Mode**
- Start the app and select "Fun Mode" to see all premium features
- You'll see the **Premium Demo Controls** at the top of the screen

### **2. Demo Controls Overview**
At the top of Fun Mode, you'll see:
- **Current Plan Badge** (🆓 BASIC/⭐ PREMIUM/👑 PRO) - Click to see detailed status
- **TestTube button** - Toggle demo controls on/off
- **Plan switcher buttons** - Instantly switch between Basic, Premium, Pro

---

## 🎯 **What to Test by Plan**

### **🆓 Basic Plan (Free)**
**What you get:**
- 5 daily life simulations
- 25 DNA traits available
- 3 templates
- No save slots
- Static life events only

**Test this:**
- Try generating more than 5 lives (should hit limit)
- Check that character editing is locked
- AI questions should be disabled (100% static events)

### **⭐ Premium Plan ($9.99)**
**What unlocks:**
- ✅ **Unlimited simulations**
- ✅ **AI-generated questions** (70% dynamic vs static)
- ✅ **Character customization** (edit names, ages)
- ✅ **10 save slots**
- ✅ **Export (JSON/PDF)**
- ✅ **Advanced analytics**

**Test this:**
1. Switch to Premium plan using demo controls
2. Generate multiple lives - no limits!
3. During life simulation, try editing character name/age
4. Notice AI questions are more dynamic and contextual

### **👑 Pro Plan ($19.99)**
**What unlocks (Everything in Premium +):**
- ✅ **API Access** with 10,000 monthly calls
- ✅ **Custom trait creation**
- ✅ **Bulk generation** (100 lives at once)
- ✅ **Scientific mode access**
- ✅ **Beta features**

**Test this:**
1. Switch to Pro plan using demo controls
2. Check API Keys tab in subscription modal (should be unlocked)
3. Look for advanced features in templates and settings

---

## 🔍 **How to Test Each Feature**

### **📊 View Premium Status**
- Click the plan badge (🆓 BASIC/⭐ PREMIUM/👑 PRO) in top menu
- See detailed breakdown of all features and usage limits
- Green checkmarks = available, locks = locked

### **🎮 Test Life Generation Limits**
1. Start on Basic plan
2. Generate lives until you hit the 5/day limit
3. Switch to Premium - limits should disappear
4. Generate more lives freely

### **🤖 Test AI Questions**
1. On Basic: Life events are repetitive/static
2. Switch to Premium/Pro: Events become more dynamic and contextual
3. AI adapts questions based on character's age, stats, and story

### **✏️ Test Character Editing**
1. Basic plan: Edit button disabled in life simulation
2. Premium+: Can edit character names, ages, backgrounds during simulation

### **🔑 Test API Access (Pro Only)**
1. Switch to Pro plan
2. Open subscription modal → API Keys tab
3. Should see API key creation interface
4. Basic/Premium users see upgrade prompt

### **💾 Test Save/Export Features**
1. Basic: No save slots available
2. Premium: 10 save slots, JSON/PDF export
3. Pro: Unlimited saves, all export formats

---

## 🐛 **Debug & Troubleshooting**

### **Debug Information**
- Click **Debug Info** button in demo controls
- Check browser console for premium state details
- Premium status overlay shows real-time feature availability

### **Reset Demo**
- Use **Reset Demo** button to clear all test data
- Returns to Basic plan with fresh state
- Clears localStorage premium data

### **Common Issues**
- **Features not updating:** Try refreshing the page
- **Plan not switching:** Check browser console for errors
- **Demo controls missing:** Make sure you're in Fun Mode

---

## 🎯 **Key Things to Verify**

### ✅ **Feature Gating Works**
- [ ] Basic users hit simulation limits
- [ ] Premium features locked for Basic users  
- [ ] Pro features locked for Premium users
- [ ] Upgrade prompts show appropriate messages

### ✅ **UI Updates Correctly**
- [ ] Plan badge updates when switching
- [ ] Feature status reflects current plan
- [ ] Premium status overlay shows correct info
- [ ] Demo controls work smoothly

### ✅ **Realistic Experience**
- [ ] Switching plans feels natural
- [ ] Premium features provide clear value
- [ ] Limitations are communicated clearly
- [ ] Upgrade prompts are helpful, not annoying

---

## 💡 **Pro Tips for Testing**

1. **Test the upgrade flow:** Start Basic → Premium → Pro to experience full journey
2. **Try hitting limits:** Generate many lives on Basic to test restrictions
3. **Compare experiences:** Switch back and forth to feel the difference
4. **Check all modes:** Test in Scientist/Educational modes too (limited premium features)
5. **Mobile testing:** Try on different screen sizes

---

## 🚀 **Ready to Test!**

The premium system is now fully integrated with:
- ✅ Database-backed subscription storage
- ✅ Real-time feature gating
- ✅ Comprehensive API key system for Pro users
- ✅ Usage tracking and analytics
- ✅ Smooth upgrade experiences

**Start testing by switching to Fun Mode and playing with the demo controls at the top!**

---

*This is a demo/testing mode. In production, plan changes would happen through Stripe payment processing.*
