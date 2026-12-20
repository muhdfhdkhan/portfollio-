import React from 'react';
import { motion, useReducedMotion } from 'motion/react';
import type { StackListProps } from './StackList.types';

export default function StackList({ groups, theme, reduceMotion }: StackListProps) {
  const systemReduced = useReducedMotion() ?? false;
  const off = reduceMotion || systemReduced;

  return (
    <motion.section
      className="stack-flow"
      data-theme={theme}
      aria-label="Technology stack"
      initial={off ? 'show' : 'hidden'}
      whileInView="show"
      viewport={{ once: true, amount: 0.12 }}
      variants={{ hidden: {}, show: { transition: { staggerChildren: 0.08 } } }}
    >
      {groups.map((group, groupIndex) => (
        <motion.article
          className="stack-flow__row"
          key={group.name}
          variants={{
            hidden: { opacity: 0, y: 30 },
            show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1] } },
          }}
          whileHover={off ? undefined : { x: 4 }}
        >
          <div className="stack-flow__name">
            <motion.span
              className="stack-flow__dot"
              style={{ backgroundColor: group.color }}
              variants={{
                hidden: { scale: 0, opacity: 0 },
                show: { scale: 1, opacity: 1, transition: { type: 'spring', stiffness: 340, damping: 18 } },
              }}
            />
            <span className="stack-flow__label">{group.name}</span>
            <span className="stack-flow__index">0{groupIndex + 1}</span>
          </div>

          <div className="stack-flow__chips">
            {group.items.map((item, chipIndex) => (
              <motion.span
                className="stack-flow__chip"
                key={item}
                variants={{
                  hidden: { opacity: 0, y: 12, scale: 0.94 },
                  show: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.34, delay: chipIndex * 0.025, ease: 'easeOut' } },
                }}
                whileHover={off ? undefined : { y: -3, scale: 1.045, transition: { duration: 0.18 } }}
              >
                {item}
              </motion.span>
            ))}
          </div>

          <motion.span
            className="stack-flow__accent"
            style={{ backgroundColor: group.color }}
            variants={{
              hidden: { scaleX: 0, opacity: 0 },
              show: { scaleX: 1, opacity: 0.55, transition: { duration: 0.7, ease: [0.16, 1, 0.3, 1] } },
            }}
          />
        </motion.article>
      ))}
    </motion.section>
  );
}
