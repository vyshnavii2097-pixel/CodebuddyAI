import { SupportedLanguage } from '../types/tutor';

export interface CodeSample {
  id: string;
  language: SupportedLanguage;
  title: string;
  subtitle: string;
  code: string;
}

export const SUPPORTED_LANGUAGES: SupportedLanguage[] = [
  'Python',
  'Java',
  'C',
  'C++',
  'JavaScript',
];

export const HACKATHON_DEMO_CODE = `a = 10
b = 0
result = a / b
print(result)`;

export const CODE_SAMPLES: CodeSample[] = [
  {
    id: 'python-div-zero',
    language: 'Python',
    title: 'Division by Zero Demo',
    subtitle: 'Preloaded hackathon example',
    code: HACKATHON_DEMO_CODE,
  },
  {
    id: 'python-loop-avg',
    language: 'Python',
    title: 'Student Score Average',
    subtitle: 'For loop and list calculation',
    code: `scores = [85, 90, 78, 92]
total = 0

for score in scores:
    total += score

average = total / len(scores)
print("Average score:", average)`,
  },
  {
    id: 'java-grade-check',
    language: 'Java',
    title: 'Grade Checker Bug',
    subtitle: 'Array index boundary mistake',
    code: `public class GradeCheck {
    public static void main(String[] args) {
        int[] marks = {75, 88, 91};
        int sum = 0;

        for (int i = 0; i <= marks.length; i++) {
            sum += marks[i];
        }

        System.out.println("Total: " + sum);
    }
}`,
  },
  {
    id: 'c-sum-loop',
    language: 'C',
    title: 'Sum of Numbers',
    subtitle: 'For loop with uninitialized variable',
    code: `#include <stdio.h>

int main() {
    int n = 5;
    int sum;

    for (int i = 1; i <= n; i++) {
        sum = sum + i;
    }

    printf("Sum = %d\\n", sum);
    return 0;
}`,
  },
  {
    id: 'cpp-even-counter',
    language: 'C++',
    title: 'Even Number Counter',
    subtitle: 'Conditionals and modulo operator',
    code: `#include <iostream>
using namespace std;

int main() {
    int numbers[] = {2, 5, 8, 11, 14};
    int evenCount = 0;

    for (int i = 0; i < 5; i++) {
        if (numbers[i] % 2 == 0) {
            evenCount++;
        }
    }

    cout << "Even numbers: " << evenCount << endl;
    return 0;
}`,
  },
  {
    id: 'js-cart-total',
    language: 'JavaScript',
    title: 'Discount Calculator',
    subtitle: 'Assignment vs comparison bug',
    code: `function applyDiscount(price, isMember) {
  let finalPrice = price;

  if (isMember = true) {
    finalPrice = price * 0.8;
  }

  return finalPrice;
}

console.log(applyDiscount(100, false));`,
  },
];

export function getDefaultSampleForLanguage(language: SupportedLanguage): CodeSample {
  return (
    CODE_SAMPLES.find((s) => s.language === language) ?? CODE_SAMPLES[0]
  );
}
